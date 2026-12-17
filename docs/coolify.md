# Putting the store online with Coolify

Do the steps in this order. Never put passwords or keys in this repository: it is public.

## 1. Domain

At your domain provider, add an `A` record from your domain to the IP address of the VPS, and
another one for `www` if you want it. Without a domain yet, use the test address that Coolify
suggests.

## 2. Database

1. **+ New → PostgreSQL**. In **General**, set the image to `postgres:17`.
2. Leave public access off.
3. **Start**, then copy the **Postgres URL (internal)**.

## 3. Your products and settings

Do this before the first deployment. It also brings your admin account, so nobody else can create
the first one.

1. On your computer, in the project folder, make the two files:

   ```powershell
   docker exec cosmetics-store-db sh -c 'pg_dump -U $POSTGRES_USER -d cosmetics -Fc --no-owner -f /tmp/store.dump'
   docker cp cosmetics-store-db:/tmp/store.dump ..\store.dump
   tar -czf ..\store-photos.tar.gz -C public media
   ```

2. In Coolify, open the database → **Backups → Import backup**, and choose `store.dump`.

Both files hold private data. Keep them out of the project folder and do not share them.

## 4. The store

1. **+ New → Public Repository**: `https://github.com/synetMa/cosmeticsa`, branch `main`.
2. Build pack: **Dockerfile**. Port: `3000`.
3. Set the domain, starting with `https://`.
4. **Environment Variables → Developer view**. Paste this and fill it in:

   ```dotenv
   NEXT_PUBLIC_SERVER_URL=https://your-domain
   # coolify: literal buildtime=false
   DATABASE_URL=the internal Postgres URL from step 2
   # coolify: literal buildtime=false
   PAYLOAD_SECRET=a long random value
   # coolify: literal buildtime=false
   PREVIEW_SECRET=another long random value
   # coolify: buildtime=false
   SITE_NAME=Cosmeticsa
   ```

   Make each random value with `openssl rand -hex 32` on the VPS. `NEXT_PUBLIC_SERVER_URL` must be
   exactly the domain of point 3, without a `/` at the end. After changing it, deploy again.

5. **Persistent Storage → Add → Volume Mount**, twice. Without them, photos are lost at each update:
   - `/app/public/media`
   - `/app/storage`
6. Leave Coolify's own **Healthcheck** off: the Dockerfile has one.
7. **Deploy**. The database tables are created or updated when the store starts.

## 5. Your photos

Copy `store-photos.tar.gz` to the VPS, then run this there. `docker ps` shows the container's name.

```sh
gunzip -c store-photos.tar.gz | docker cp - CONTAINER_NAME:/app/public
```

## 6. Emails

Order emails and "forgot password" need a mail server. Add these variables, each with
`# coolify: literal buildtime=false` above it: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`,
`EMAIL_FROM`. Then deploy again.

## 7. Backups

- Database → **Backups → + Add**: `daily`.
- Store → **Backups → Storage backups → Add**: one for each of the two volumes, `daily`.
- Add a storage outside the VPS (S3, SFTP…) to all three. A backup on the same server is lost with it.

## 8. Updates from GitHub

Store → **Advanced → Deployment → Auto deploy**: "Deploy on push (webhooks)". Then, in
**Webhooks**, set a random secret and add the address shown to the GitHub repository settings
(**Webhooks → Add webhook**, content: just the push event, same secret).

## Server clean-up

**Servers → Docker Cleanup**: keep "Keep unused volumes". Deleting unused volumes could erase the data of
stopped programs.
