# Account behavior

Guest play opens directly in the app. The WebView stores local progress separately from the system browser.

For Google or Apple sign-in, the app opens the game in the system browser. Choose Sign in there and play in that browser to use account saves. The browser session and local app save stay separate. Changing between them does not transfer progress.

World binds its login request and callback to the initiating browser with an HTTP-only cookie. Opening an in-progress WebView sign-in URL in another browser breaks that check. Neither shell forwards credentials, cookies or a pending sign-in URL. There is no app exchange endpoint.
