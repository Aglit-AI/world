// Public identities from the issued app iOS profile and Google Play app signing certificate.
// Never read a keystore, provisioning profile or release environment in the CDN exporter.
const bundle = 'ai.aglit.aglitica';
const appID = 'JXF6MR68Q8.' + bundle;
const fingerprints = [
  'A3:51:8F:7D:A2:B8:AC:83:B6:56:E3:9C:F5:10:3D:71:B9:A3:84:85:ED:7C:18:CE:34:C9:4B:F1:53:A7:E5:C7'
];

export const appLinks = new Map([
  ['.well-known/apple-app-site-association', JSON.stringify({
    applinks: { details: [{ appIDs: [appID], components: [{ '/': '/' }] }] }
  }) + '\n'],
  ['.well-known/assetlinks.json', JSON.stringify([{
    relation: ['delegate_permission/common.handle_all_urls'],
    target: { namespace: 'android_app', package_name: bundle, sha256_cert_fingerprints: fingerprints }
  }]) + '\n']
]);
