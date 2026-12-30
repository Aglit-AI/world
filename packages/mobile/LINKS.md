# World links

Use `https://world.aglit.ai/` for a shareable URL. A supported installation can open the app. Web players can follow the same link. Play still asks for the usual guest or account choices. Opening a valid link during play saves locally and returns to the title for the new destination. A failed save leaves the session open.

| Example | Meaning |
| --- | --- |
| `?go=earth&lat=37.87206&lon=-122.257832&heading=90&tilt=75` | UC Berkeley, facing east |
| `?go=ocean&lat=36.8&lon=-122.12&depth=25&heading=270&tilt=82` | 25 metres below the surface, facing west |
| `?go=space&x=1&y=2&z=3&unit=ly&heading=125&tilt=85` | A heliocentric J2000 point in light years |
| `?go=party&heading=180&tilt=80#party=PARTY_UUID` | Join a private party and face south |

- Use signed decimal degrees. Map coverage extends to ±85° latitude and ±180° longitude. Buildings and terrain can adjust the arrival point. Legacy `start=lat,lon` and `look=lat,lon` remain available.
- Ocean depth runs from 0 to 11,000 metres. Zero stays on the surface. The magnitude of `z` also works. World checks for actual water and limits descent at the seabed. Omitting depth uses the site's default dive.
- In space the Sun is the origin, X points at the J2000 equinox, Y at right ascension 6 h, Z at the north celestial pole. Optionally set `ly` to the number of light years per coordinate unit. It defaults to 1.
- Heading runs clockwise from 0° north to 90° east. In space +Y is north and +X is east. Tilt runs from 0° down through 90° level to 180° up. The normal camera and terrain limits still apply. Omit the angles to use the usual view.

## Private parties

In Settings → Private party, Copy invite includes your current in-game view. Join party accepts the URL or just its ID. Append `#party=PARTY_UUID` to any destination. Keep the whole invite private. The fragment stays out of the HTTP request.

To wrap an existing invite, use `aglitworld://party#party=` followed by `encodeURIComponent(inviteURL)`. An embedded World URL can supply the coordinates and angles. A branded HTTPS URL can supply its World ID in the fragment. World never follows a third-party redirect or resolves an arbitrary short URL. An explicit outer destination takes precedence.

```js
import { partyLink } from './src/ui/worldLinks.js';

const href = partyLink(existingInviteURL, {
  go: 'ocean', lat: 36.8, lon: -122.12, depth: 25, heading: 270, tilt: 82
}, 'https://world.aglit.ai');
```

## Mobile routing and rollout

`aglitworld://open?go=earth&…` and `aglitworld://earth?…` target the same game root. The native shells forward the query and fragment to the configured game. A named route becomes `go`. Keep the root, host and scheme stable. New destination types and parameters belong in the hosted game. A new app scheme or new associated host requires native changes.

1. Enable Associated Domains for the iOS App ID and issue a matching App Store provisioning profile. Keep the existing distribution identity. Verify the public Android app signing fingerprint in Play Console on key rotation.
2. Publish the matching game, CDN and Worker. Verify HTTPS 200, JSON content and no redirects for both `/.well-known/apple-app-site-association` and `/.well-known/assetlinks.json`.
3. Ship the updated mobile apps. Test a cold start and an already running session from a link in another app. Check a private invite, a malformed link, a browser sign-in and the web fallback with the app uninstalled.
