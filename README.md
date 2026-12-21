# Homebridge Pi-hole · @jhongturney

This fork of [arendruni/homebridge-pihole](https://github.com/arendruni/homebridge-pihole) targets Pi-hole 6, Homebridge 2.5 or later in the 2.x series, and Node.js 22.19+, 24 or 26.

Download the plugin tarball from [Releases](https://github.com/jhongturney/homebridge-pihole/releases). Install it in the Homebridge environment with `npm install -g ./homebridge-pihole-1.2.2.tgz` and restart Homebridge. Existing configurations keep the `Pihole` accessory name. Use a Pi-hole app password and HTTPS when connecting over a network.

## Configuration

There are the following options:

- `name` Required. Accessory name, default is _Pi-hole_.

### Pi-hole Configuration

- `auth` Pi-hole password or app password when using 2FA, see the section on [how to get an app password](#how-to-get-a-pi-hole-app-password).
- `baseUrl` Pi-hole base URL, default is `http://localhost`.
- `path` The directory where the Pi-hole dashboard is located. Default is `/api`.
- `rejectUnauthorized` If the HTTPS agent should check the validity of SSL cert, set it to `false` to allow self-signed certs to work. Default is `true`.
- `time` How long Pi-hole will be disabled, in seconds, default is 0 that means permanently disabled.
- `reversed` When set to `true` reverse the status of Pi-hole. When Pi-hole is _off_ the plugin will be set to _on_ and when Pi-hole is _on_ the plugin will be set to _off_. Default is `false`.
- `persistSession` If the session should be persisted to disk. Default is `false`.
- `logLevel` Logging level, three different levels: 0: logging disabled, 1: logs only HTTP errors, 2: logs HTTP methods, API endpoints and status codes. The UI defaults to 1.

### Device Information

- `manufacturer` Custom manufacturer, default is _Raspberry Pi_.
- `model` Custom model, default is _Pi-hole_.
- `serial-number` Should be a 9 digit number in the string format _123-456-789_.

See the [sample-config.json](sample-config.json) file to see an example of how to configure the accessory. In the example the configured accessory will disable Pi-hole for a time interval of two minutes (120 seconds).

## How to get a Pi-hole app password

1. Login into your Pi-hole Admin Console.
2. Navigate to the _Settings_ page and then to the  _Web interface / API_ tab, and enable the _Expert_ settings.
3. In the _Advanced Settings_ panel, click on the _Configure app password_ button, a popup window will ask for confirmation, go ahead and copy the app password then click on _Enable new app password_.
4. Paste your App password in the homebridge-pihole configuration file.

## Common Errors

### api_seats_exceeded

This error occurs when the maximum number of Pi-hole API sessions is reached. By default, the plugin does not persist sessions, so each time Homebridge restarts, a new session is created. To fix this, you can:

1. Enable `persistSession` in the configuration.
2. Delete old sessions that are not expired (from Pi-hole `/admin/settings/api` page remove session with userAgent `homebridge-pihole`).
3. Increase the `webserver.api.max_session` Pi-hole setting.

## Development

Use a current Node 22 patch (22.22.1 or later), Node 24 or Node 26 for development. The installed plugin still supports Node 22.19+. Run `npm ci`, `npm run check:deps`, `npm run lint` and `npm run build`. Run `npm run test:unit` and `npm run test:compat` without hardware. The full `npm test` also runs the Pi-hole integration tests and requires a running Docker daemon.
