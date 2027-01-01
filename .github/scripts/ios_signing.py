"""Create (or clean up) iOS App Store signing files via the App Store Connect API.

Usage:
  python ios_signing.py create  OUTDIR   -> writes dist.p12, profile.mobileprovision,
                                            credentials.json, signing-ids.json
  python ios_signing.py revoke  IDS.json -> revokes the certificate and deletes the
                                            profile listed in IDS.json (best effort)

  python ios_signing.py register         -> registers BUNDLE_ID (needs APP_NAME)
  python ios_signing.py app-id           -> prints the App Store Connect app ID

Environment: ASC_KEY_PATH, ASC_KEY_ID, ASC_ISSUER_ID, BUNDLE_ID.
Only the certificate this workflow created on its previous run is ever revoked.
"""
import base64
import json
import os
import secrets
import sys
import time
import urllib.error
import urllib.request

import jwt
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.hazmat.primitives.serialization import pkcs12
from cryptography.x509.oid import NameOID

API = 'https://api.appstoreconnect.apple.com/v1'


def token():
    key = open(os.environ['ASC_KEY_PATH']).read()
    now = int(time.time())
    return jwt.encode(
        {'iss': os.environ['ASC_ISSUER_ID'], 'iat': now, 'exp': now + 1100, 'aud': 'appstoreconnect-v1'},
        key, algorithm='ES256', headers={'kid': os.environ['ASC_KEY_ID'], 'typ': 'JWT'})


def call(method, path, body=None):
    req = urllib.request.Request(API + path, method=method,
                                 data=json.dumps(body).encode() if body is not None else None,
                                 headers={'Authorization': 'Bearer ' + token(), 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            raw = r.read()
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        detail = e.read().decode(errors='replace')
        raise SystemExit(f'::error::App Store Connect {method} {path} failed ({e.code}): {detail[:800]}')


def create(outdir):
    os.makedirs(outdir, exist_ok=True)
    bundle = os.environ['BUNDLE_ID']
    ids = [d for d in call('GET', f'/bundleIds?filter[identifier]={bundle}&limit=50')['data']
           if d['attributes']['identifier'] == bundle]
    if not ids:
        raise SystemExit(f'::error::Bundle ID {bundle} is not registered yet. Run the "Register app ID with Apple" workflow first.')
    bundle_res = ids[0]['id']

    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    csr = (x509.CertificateSigningRequestBuilder()
           .subject_name(x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, 'Store build EAS'),
                                    x509.NameAttribute(NameOID.COUNTRY_NAME, 'HK')]))
           .sign(key, hashes.SHA256()))
    csr_pem = csr.public_bytes(serialization.Encoding.PEM).decode()
    cert_res = call('POST', '/certificates', {'data': {'type': 'certificates', 'attributes': {
        'csrContent': csr_pem, 'certificateType': 'DISTRIBUTION'}}})['data']
    cert = x509.load_der_x509_certificate(base64.b64decode(cert_res['attributes']['certificateContent']))
    print('Created distribution certificate', cert_res['id'], cert.subject.rfc4514_string())

    password = secrets.token_urlsafe(18)
    enc = (serialization.PrivateFormat.PKCS12.encryption_builder().kdf_rounds(50000)
           .key_cert_algorithm(pkcs12.PBES.PBESv1SHA1And3KeyTripleDESCBC)
           .hmac_hash(hashes.SHA1()).build(password.encode()))
    p12 = pkcs12.serialize_key_and_certificates(b'Store build Distribution', key, cert, None, enc)
    open(os.path.join(outdir, 'dist.p12'), 'wb').write(p12)

    prof = call('POST', '/profiles', {'data': {
        'type': 'profiles',
        'attributes': {'name': f'{bundle} App Store {time.strftime("%Y%m%d-%H%M%S")}', 'profileType': 'IOS_APP_STORE'},
        'relationships': {'bundleId': {'data': {'type': 'bundleIds', 'id': bundle_res}},
                          'certificates': {'data': [{'type': 'certificates', 'id': cert_res['id']}]}}}})['data']
    open(os.path.join(outdir, 'profile.mobileprovision'), 'wb').write(base64.b64decode(prof['attributes']['profileContent']))
    print('Created App Store profile', prof['id'])

    json.dump({'ios': {'provisioningProfilePath': os.path.join(outdir, 'profile.mobileprovision'),
                       'distributionCertificate': {'path': os.path.join(outdir, 'dist.p12'), 'password': password}}},
              open(os.path.join(outdir, 'credentials.json'), 'w'), indent=2)
    json.dump({'certificate': cert_res['id'], 'profile': prof['id']},
              open(os.path.join(outdir, 'signing-ids.json'), 'w'), indent=2)


def register():
    """Add the bundle ID to the Apple Developer account if it is not there yet."""
    bundle = os.environ['BUNDLE_ID']
    have = [d for d in call('GET', f'/bundleIds?filter[identifier]={bundle}&limit=50')['data']
            if d['attributes']['identifier'] == bundle]
    if have:
        print(f'{bundle} is already registered.')
        return
    call('POST', '/bundleIds', {'data': {'type': 'bundleIds', 'attributes': {
        'identifier': bundle, 'name': os.environ['APP_NAME'], 'platform': 'IOS'}}})
    print(f'Registered {bundle}. You can now create the app in App Store Connect.')


def app_id():
    """Print the App Store Connect app ID that belongs to the bundle ID."""
    bundle = os.environ['BUNDLE_ID']
    apps = [a for a in call('GET', f'/apps?filter[bundleId]={bundle}&limit=50')['data']
            if a['attributes']['bundleId'] == bundle]
    if not apps:
        raise SystemExit(f'::error::No app with bundle ID {bundle} in App Store Connect yet. Create it there first (Apps, +, New App).')
    print(apps[0]['id'])


def revoke(ids_file):
    if not os.path.exists(ids_file):
        print('No earlier signing files to clean up.')
        return
    ids = json.load(open(ids_file))
    for kind, path in (('profile', '/profiles/'), ('certificate', '/certificates/')):
        if not ids.get(kind):
            continue
        req = urllib.request.Request(API + path + ids[kind], method='DELETE',
                                     headers={'Authorization': 'Bearer ' + token()})
        try:
            urllib.request.urlopen(req, timeout=60)
            print(f'Removed old {kind} {ids[kind]}')
        except urllib.error.HTTPError as e:
            print(f'Old {kind} {ids[kind]} not removed ({e.code}); it may already be gone.')


if __name__ == '__main__':
    {'create': create, 'revoke': revoke, 'register': register, 'app-id': app_id}[sys.argv[1]](*sys.argv[2:])
