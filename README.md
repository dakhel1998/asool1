# Asset

Asset management system with Arabic and English support.

## Run Locally

1. Install dependencies:
   `npm install`
2. Start the development server:
   `npm run dev`

## Run With Docker

Build and start the production container:

```sh
docker compose up -d --build
```

The app will be available on:

```text
http://localhost:8080
```

View logs:

```sh
docker compose logs -f asool
```

Stop the container:

```sh
docker compose down
```

## Server Deployment Notes

1. Upload the project files to the server.
2. Create a production `.env` file on the server if you need runtime variables.
3. Run `docker compose up -d --build`.
4. Put Nginx, Apache, or your hosting proxy in front of port `8080` for the public domain and SSL.

If SSL is terminated by the reverse proxy, keep `TRUST_PROXY=true`. Set `FORCE_HTTPS=true` only after the proxy sends the correct HTTPS forwarding headers.
