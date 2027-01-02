# Hetzner’da reliz tartibi

**Asosiy yo‘l — [Coolify](#coolify).** Saytning serverda ishlashi mijozlarga sotuv ochilganini anglatmaydi. Paneldagi GitHub push webhook CI tugashini kutmaydi. Main uchun majburiy PR tekshiruvlarini sozlang. Webhook faol bo‘lsa, ayni serverga Compose yoki Fly orqali ikkinchi avtomatik deploy yoqmang.

| Yo‘l | Ishga tushishi | Ma’lumotlar bazasi |
|---|---|---|
| Coolify | main ga push → GitHub'da image → `production` → Coolify webhook | Postgres 18, post-deploy migratsiya |
| Compose | GitHub Actions orqali qo‘lda | Postgres 17, ilovadan oldin migratsiya |
| Fly | GitHub Actions orqali qo‘lda, zaxira | release_command migratsiyasi |

## Relizdan oldin

1. PR dagi CI tekshiruvlari, jumladan PostgreSQL 16 va 18 sinovlari, muvaffaqiyatli yakunlanganini tekshiring.
2. Coolify panelida joriy commit, baza versiyasi va oxirgi tiklanadigan zaxira nusxasini qayd qiling. Post-deploy migratsiya ishlaguncha yangi kod avvalgi sxema bilan ham ishlashi kerak. Ustunni o‘chirish va unga murojaatni tugatishni alohida relizlarga ajrating.
3. Deploydan so‘ng migratsiya jurnalida `[db:migrate] up to date`, `/api/health` javobida `database=up` va `degraded=false` holatlarini tekshiring. Ikkala tilda ham katalog, savat va sitemapni oching. Sinov buyurtmasini alohida test muhitida yakunlang.
4. Xatoda Coolify orqali avvalgi mos image’ga qayting. Qo‘llangan SQL fayllarini tahrirlamang. Sxema tuzatish uchun keyingi migratsiyadan foydalaning.

## Compose orqali muqobil deploy

Bitta server, Docker Compose: **Caddy** (HTTPS avtomatik) → **app** (Next.js, `Dockerfile`)
→ **Postgres 17** (server ichida, internetga ochilmaydi). Yonida: **migrate** (har deploy'da
app'dan oldin), **backup** (kunlik `pg_dump`), **bot** (Telegram klub, ixtiyoriy).
Rasmlar — Hetzner Object Storage (S3).

Fayllar: `deploy/hetzner/` (`compose.yaml`, `Caddyfile`, `.env.example`, `setup.sh`),
workflow: `.github/workflows/hetzner-deploy.yml`.

CI tekshirilgan `main` uchun qo‘lda Run workflow → image `ghcr.io/elmun-technologies/drschats:<sha>` → serverda
`migrate` + `up -d` → `https://www.govita.uz/api/health` tekshiriladi.

> **Qonun.** ZRU-547 (shaxsiy maʼlumotlar) Oʻzbekiston fuqarolarining maʼlumotini
> Oʻzbekistondagi serverda saqlashni talab qiladi; Hetzner — Germaniya/Finlyandiya.
> Ishga tushirishdan oldin yurist bilan tekshiring (pd.gov.uz reyestri ham). Kerak boʻlsa xuddi
> shu `deploy/hetzner/` mahalliy VPS'da (UZ data-markaz) ham oʻzgarishsiz ishlaydi.

<a id="coolify"></a>

## Hozirgi holat: Coolify (2026-11-14, jonli)

Sayt Vercel'dan (Hobby limit tufayli 2026-11-12 da toʻxtatilgan) **Coolify**ga koʻchirildi va
2026-11-14 dan `www.govita.uz` shu yerdan xizmat qiladi —
yuqoridagi Compose toʻplami emas, Coolify UI'dagi resurslar (server `ubuntu-8gb-hel1-1`,
`2.29.137.243`, Coolify loyiha **Govita → production**):

| Resurs | Nima | Izoh |
|---|---|---|
| `govita-web` | Next.js, `Dockerfile` (Node 22), port 3000 | Post-deploy: `node scripts/db/migrate.mjs`; limit 2 GB RAM, CPU weight 2048 |
| `govita-postgres` | Postgres 18 | **Asosiy baza** — Vercel ham shunga ulangan edi (migratsiyalar 0001–0037 shu yerda) |
| `govita-bot` | `govita-vip-bot/compose.yaml` (bot `@go_vitabot`) | `GOVITA_API_URL` = `https://www.govita.uz/api/bot`, `GOVITA_API_KEY` = saytdagi `BOT_API_KEY` |
| `seaweedfs-…` | S3 (rasm yuklash, hozircha ishlatilmaydi) | Ulansa: `AWS_S3_FORCE_PATH_STYLE=true`, `STORAGE_PUBLIC_URL=https://<host>/<bucket>` |

**Muhit oʻzgaruvchilari** (`govita-web` → Environment Variables): `DATABASE_URL` (govita-postgres'ning
*internal* URL'i), `GOVITA_PRODUCTION=1`, `NEXT_PUBLIC_SITE_URL=https://www.govita.uz` (build-time),
sirlar `ADMIN_SESSION_SECRET`, `INTEGRATION_ENCRYPTION_KEY` (64 hex), `MESSAGE_LINK_SECRET`,
`LOYALTY_SECRET`, `EMAIL_TOKEN_SECRET`, `CRON_SECRET`, `BOT_API_KEY`, `RATE_LIMIT_SALT`,
`TELEGRAM_CLUB_BOT_TOKEN` (= bot'ning `BOT_TOKEN`), build-time `NEXT_PUBLIC_TELEGRAM_CLUB_BOT`.
Sirlar 2026-11-14 da **yangidan** yaratildi (Vercel'dagilarni oʻqib boʻlmaydi): shuning uchun
`/admin/integrations` dagi Payme/Click kalitlari qayta kiritiladi.

**Cron**: Vercel cron oʻrniga Coolify → `govita-web` → Scheduled Tasks:
`0 6 * * *` — `node -e "fetch('http://127.0.0.1:3000/api/cron/marketing',{headers:{authorization:'Bearer '+process.env.CRON_SECRET}}).then(r=>console.log(r.status))"`.
Xabarlar ishchisi (`instrumentation.ts`) jarayon ichida oʻzi yuradi.

**Deploy (avtomatik, 2026-12-28 dan)**: image **GitHub'da** yigʻiladi, serverda emas — build ~3 GB xotira oladi va
2026-12-27 da umumiy serverni ~2 soatga toʻxtatgan edi. `main` ga merge → `.github/workflows/image.yml` (arm64 build →
image ishga tushirilib, sahifalari ochib koʻriladi → `ghcr.io/elmun-technologies/drschats` → digest `production`
branch'iga yoziladi) → GitHub webhook (repo Settings → Webhooks,
`http://2.29.137.243:8000/webhooks/source/github/events/manual`, faqat `push`) → Coolify `govita-web` (Git Source →
branch **`production`**) tayyor image'ni tortib, konteynerni almashtiradi. Oxirida workflow
`https://www.govita.uz/version.txt` shu commit'ni koʻrsatishini kutadi; 6 daqiqada chiqmasa `production` ni yana bir marta
push qiladi, 15 daqiqada chiqmasa run qizil boʻladi va GitHub email yuboradi (sayt eski versiyada ishlayveradi).
`docs/`, `design/`, `backend/`, `govita-vip-bot/` va `CLAUDE.md` oʻzgarishi saytni deploy qilmaydi.

- `production` branch'ini qoʻlda tahrirlamang va merge qilmang: unda bitta generatsiya qilingan `Dockerfile` bor (`FROM …@sha256:…`).
- **Orqaga qaytarish**: GitHub → Actions → «Image and deploy» → eski commit run'i → Re-run all jobs; yoki Coolify → Deployments → eski deploy.
- **Zaxira (GitHub ishlamasa)**: Coolify → `govita-web` → Git Source → branch `main` → Redeploy — image serverning oʻzida yigʻiladi.
- Yangi `NEXT_PUBLIC_*` yoki boshqa build qiymati Coolify'da emas, `image.yml` dagi `--build-arg` da oʻzgaradi (ochiq qiymatlar). Sirlar faqat Coolify'da.

Uzilishsiz almashish **healthcheck**ga tayanadi: `Dockerfile` dagi `HEALTHCHECK` (2026-12-14, `production` ga ham koʻchiriladi)
`/uz` ni 15 s da bir soʻraydi — yangi konteyner javob bermaguncha trafik eskisida
qoladi. Coolify `govita-web` → **Health Checks** boʻlimida tekshiruv oʻchiq boʻlsa, Dockerfile'dagisi ishlatiladi;
u yerda yoqilsa — yoʻl `/uz`, port `3000` boʻlsin (`/api/health` emas: baza uzilganda u 503 beradi va proksi
saytni butunlay oʻchirib qoʻyadi, holbuki doʻkon oʻrnatilgan katalog bilan ishlay oladi). Webhook siri Coolify'da
(`govita-web` → Webhooks → GitHub) va GitHub'da bir xil boʻlishi shart. Migratsiyalar post-deploy
buyrugʻida (`node scripts/db/migrate.mjs`) — shuning uchun ular faqat kengaytiruvchi boʻlsin.
Xuddi shu webhook `govita-bot` ni ham qayta quradi (uning Webhooks → GitHub siri ham bir xil):
har pushda bot ~30 soniya qayta ishga tushadi.

**Serverda qoʻlda `git pull` / `docker compose up` QILMANG.** Bot va sayt Coolify konteynerlarida;
serverda alohida `docker compose up -d bot` ishga tushirilsa, ikkinchi bot oʻsha token bilan
Telegram'dan yangilanish soʻraydi (`TelegramConflictError`) va xabarlar ikkiga boʻlinib yoʻqoladi.
Yangi kod — faqat `main` ga merge orqali (yoki Coolify'da **Redeploy**).

**Qoʻlda deploy / muammo boʻlsa — tartib:**
1. Coolify → Govita → production → `govita-web` → **Deployments**: oxirgi deploy holati va logi.
2. Webhook kelmagan boʻlsa: GitHub → repo Settings → Webhooks → oxirgi yetkazish (Recent Deliveries),
   yoki Coolify'da **Redeploy** tugmasi.
3. Sayt ochilmasa: `govita-web` → **Logs** (Next.js xatosi), keyin konteyner ichida
   `node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>r.text()).then(console.log)"`.
4. Yangi muhit oʻzgaruvchisi: `govita-web` → Environment Variables → Add → **Redeploy** (`NEXT_PUBLIC_*`
   build vaqtida oʻqiladi — ular `.github/workflows/image.yml` da; qolganlari Redeploy bilan kuchga kiradi).
5. Baza: `govita-postgres` → **Backups** (har 6 soatda, 14 kun; «Back Up Now» — qoʻlda nusxa).
   Har katta oʻzgarishdan oldin qoʻlda backup oling. Hozircha nusxalar shu serverning oʻzida —
   tashqi saqlash (S3/Storage Box) ulanishi kerak.
6. Bot: `govita-bot` → Logs — «Run polling for bot @go_vitabot» boʻlishi kerak; `govita backend 401/402`
   = sayt manzili yoki `GOVITA_API_KEY` saytdagi `BOT_API_KEY` ga mos emas.
7. Sertifikat (`NET::ERR_CERT…`/self-signed) DNS oʻzgargandan keyin: Server → Proxy → **Restart Proxy**
   (Traefik eski muvaffaqiyatsiz urinishni eslab qoladi; serverdagi hamma saytlar bir necha soniya uziladi).

**Sirlar**: `govita-web` dagi sirlar 2026-11-14 da yangidan yaratilgan; `INTEGRATION_ENCRYPTION_KEY` ni
**oʻzgartirmang** — oʻzgarsa `/admin/integrations` dagi barcha kalitlar (Payme, Click, Eskiz…) qayta
kiritiladi. Qiymatlarning nusxasini parol menejerida saqlang.

**DNS**: `govita.uz` registratori — Ahost, nameserverlari — **Vercel** (Zoho Mail MX/SPF/DKIM ham shu yerda;
Vercel jamoasi Pro'ga oʻtkazilgan, aks holda bloklangan jamoada DNS tahrirlanmaydi). Vercel'ning oʻzgarmas
standart `ALIAS` yozuvlarini bizning `@` va `www` **A 2.29.137.243** yozuvlari bekor qiladi; MX/TXT/CAA/`ai`
tegilmagan. Vercel `drschats` loyihasidan domen olib tashlangan, cron oʻchirilgan, Git uzilgan.
Keyingi qadam: DNS'ni Cloudflare'ga koʻchirish (yozuvlar nusxalanadi, keyin Ahost'da NS) va Vercel'dan butunlay chiqish.
DNS oʻzgargach sertifikat olinmasa (Traefik eski xatoni eslab qoladi): Server → Proxy → Restart Proxy.

## 1. Server (bir marta, ~20 daqiqa)

1. **Hetzner Cloud → Add server**: Ubuntu 24.04, joy **Falkenstein / Nuremberg**
   (Toshkentgacha eng yaqin), turi **CPX21** (3 vCPU, 4 GB) yoki **CX32** (4 vCPU, 8 GB).
   2 GB yetmaydi (Next + Postgres). **Backups** belgisini yoqing (+20%, kunlik disk nusxasi).
   SSH kalitingizni qoʻshing.
2. Serverga kiring va sozlang:
   ```bash
   ssh root@<server-ip>
   curl -fsSL https://raw.githubusercontent.com/elmun-technologies/drschats/main/deploy/hetzner/setup.sh | bash
   ```
   Skript: Docker, firewall (22/80/443), avtomatik yangilanishlar, `deploy` foydalanuvchisi,
   `/opt/govita/` va **ichki kalitlar bilan `.env`** (bir marta; qayta ishga tushsa tegmaydi).
3. `/opt/govita/.env` ni toʻldiring (`nano /opt/govita/.env`): `TELEGRAM_BOT_TOKEN`,
   `TELEGRAM_CHAT_ID` (**majburiy** — busiz buyurtma rad etiladi), `AWS_*`/`BUCKET_NAME`/
   `STORAGE_PUBLIC_URL` (3-band), `ESKIZ_*`.
   `POSTGRES_PASSWORD` va `INTEGRATION_ENCRYPTION_KEY` ni **parol menejeriga** saqlang —
   yoʻqolsa panelga kiritilgan kalitlar (Payme, Click, Eskiz) qayta kiritiladi.

## 2. DNS

`govita.uz` va `www.govita.uz` → server IP (A, IPv6 boʻlsa AAAA). Caddy sertifikatni
birinchi soʻrovda oʻzi oladi (80 va 443 ochiq boʻlishi shart). Asosiy manzil — `www`,
`govita.uz` unga 301.

## 3. Rasmlar: Object Storage

Hetzner Console → **Object Storage → Create bucket** (masalan `govita-media`, `fsn1`),
koʻrinishi **Public**. **S3 credentials** yarating.

```env
AWS_ENDPOINT_URL_S3=https://fsn1.your-objectstorage.com
AWS_REGION=fsn1
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
BUCKET_NAME=govita-media
STORAGE_PUBLIC_URL=https://govita-media.fsn1.your-objectstorage.com
```

`STORAGE_PUBLIC_URL` va `BUCKET_NAME` **build vaqtida ham** kerak (rasm optimizatori va CSP
shu hostga ruxsat beradi) — GitHub **Variables** ga ham yozing (4-band).

## 4. GitHub Actions orqali Compose deploy

Kompyuteringizda deploy kaliti:
```bash
ssh-keygen -t ed25519 -N "" -f govita-deploy -C github-deploy
```
`govita-deploy.pub` → serverda `/home/deploy/.ssh/authorized_keys` ga qoʻshing.

GitHub → repo → **Settings → Secrets and variables → Actions**:

| Turi | Nomi | Qiymat |
|---|---|---|
| Secret | `HETZNER_HOST` | server IP |
| Secret | `HETZNER_SSH_KEY` | `govita-deploy` (yopiq kalit) toʻliq matni |
| Secret | `HETZNER_KNOWN_HOSTS` | ixtiyoriy: `ssh-keyscan <ip>` natijasi (MITM'dan himoya) |
| Variable | `STORAGE_PUBLIC_URL`, `BUCKET_NAME` | 3-banddagi qiymatlar |
| Variable | `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_YANDEX_METRIKA_ID` | ixtiyoriy |
| Variable | `NEXT_PUBLIC_TELEGRAM_CLUB_BOT`, `NEXT_PUBLIC_DELIVERY_CUTOFF` | ixtiyoriy |

Keyin **Actions → Deploy to Hetzner → Run workflow** (main). Birinchi build ~10 daqiqa,
keyingilari kesh bilan tezroq.

**Fly'ni oʻchirish**: Fly'dan koʻchib boʻlgach `FLY_API_TOKEN` secret'ini oʻchiring — «Deploy to
Fly» oʻzi oʻtkazib yuboriladi.

## 5. Birinchi ishga tushirish

1. `https://www.govita.uz/admin/setup?token=<ADMIN_SETUP_TOKEN>` (`.env` dan) → ega akkaunti.
   Keyin `.env` dagi `ADMIN_SETUP_TOKEN` qatorini boʻshating va `docker compose up -d app`.
2. `/admin/security` → 2FA. `/admin/integrations` → Payme/Click, Eskiz, «Tizim holati».
3. Katalog birinchi ishga tushishda bazaga oʻzi koʻchadi.

**Fly'dagi bazani koʻchirish** (agar u yerda haqiqiy buyurtmalar boʻlsa):
```bash
fly mpg proxy <cluster-id> &   # localhost:16380
pg_dump "postgres://…@localhost:16380/…" --no-owner -Fc -f govita.dump
scp govita.dump deploy@<ip>:/opt/govita/backups/
ssh deploy@<ip> 'cd /opt/govita && docker compose stop app && docker compose exec -T db pg_restore -U govita -d govita --clean --if-exists --no-owner < backups/govita.dump && docker compose up -d app'
```

## 6. Telegram klub boti (ixtiyoriy)

`/opt/govita/bot.env` (namuna: `govita-vip-bot/.env.example`): `BOT_TOKEN`,
`GOVITA_API_KEY` (= `.env` dagi `BOT_API_KEY`), `OPERATOR_CHAT_ID`, `CLUB_CODE_PEPPER`.
`GOVITA_API_URL` compose'da ichki manzilga qoʻyilgan. Fayl boʻsh boʻlmasa deploy botni ham
koʻtaradi; qoʻlda: `docker compose --profile bot up -d bot`.

## Kundalik ishlar

```bash
ssh deploy@<ip>
cd /opt/govita
docker compose ps                      # holat
docker compose logs -f --tail=200 app  # log
docker compose restart app             # .env oʻzgargach: docker compose up -d app
```

**Zaxira**: `backup` har 24 soatda `/opt/govita/backups/govita-<sana>.sql.gz` (14 kun).
Bu **oʻsha diskda** — serverdan tashqariga ham nusxa oling: Hetzner Backups (1-band) va/yoki
haftada bir Object Storage'ga:
```bash
docker run --rm -v /opt/govita/backups:/b --env-file /opt/govita/.env amazon/aws-cli \
  s3 sync /b s3://govita-backup/ --endpoint-url https://fsn1.your-objectstorage.com
```
(alohida, **ochiq boʻlmagan** bucket). Tiklash:
```bash
gunzip -c backups/govita-YYYY-MM-DD-HHMM.sql.gz | docker compose exec -T db psql -U govita -d govita
```

**Orqaga qaytarish** (yangi reliz buzilsa): migratsiyalar faqat kengaytiradi, shuning uchun
eski image yangi sxemada ishlaydi:
```bash
cd /opt/govita
APP_IMAGE=ghcr.io/elmun-technologies/drschats:<eski-sha> docker compose up -d app
```
(`<eski-sha>` — GitHub → Actions dagi oxirgi yashil deploy commit'i.) Image private boʻlsa
avval `docker login ghcr.io` (read:packages tokeni).

**Yangilash ishlari serverda**: OS — avtomatik (unattended-upgrades), reboot kerak boʻlsa
`sudo reboot` (konteynerlar oʻzi koʻtariladi). Postgres major versiyasini oʻzgartirmang —
`pg-data` hajmi bilan mos kelmaydi (dump/restore orqali).

## Muammolar

| Belgi | Sabab |
|---|---|
| Sertifikat yoʻq, `ERR_SSL` | DNS hali serverga qaramaydi yoki 80-port yopiq: `docker compose logs caddy` |
| `migrate` yiqildi | `docker compose run --rm migrate` — xato matni; app eski holatda qoladi |
| `/api/health` 503 | baza: `docker compose logs db` |
| Rasm yuklanmaydi | `AWS_*`, bucket Public emas, yoki `STORAGE_PUBLIC_URL` build'da yoʻq (Variables) |
| Buyurtma «qabul qilinmadi» | `TELEGRAM_BOT_TOKEN`/`TELEGRAM_CHAT_ID` yoʻq yoki bot chatga qoʻshilmagan |

### Tashqi tekshiruv

Serverdan tashqarida `python3 scripts/storefront-health.py` yoki GitHub Actions
orqali **Govita availability → Run workflow** ishga tushiriladi. Bosh sahifaning
ikki tili, savat, toʻlov sahifasi va /api/health tekshiriladi. Skript buyurtma
yaratmaydi. Baza ishlamasa, zaxira katalog yoqilsa yoki fon jarayoni sogʻlom
boʻlmasa ham xato qaytaradi. Har bir xato 10 soniyalik tanaffus bilan yana
ikki marta tekshiriladi.

Avtomatik tekshiruv uchun GitHub Actions repository variable
`GOVITA_UPTIME_ENABLED=true` kerak. Jadval 15 daqiqalik. GitHub ishni
kechiktirishi mumkin. Actions daqiqalari sarflanadi. Bildirishnomalar
GitHub foydalanuvchisining Actions sozlamalariga bogʻliq.

Ikkala domen ham javobsiz qolsa, Hetzner serveri va Coolify ulanishi,
keyin proksi va govita-web jurnallarini tekshiring. /api/health xato bersa,
baza va fon jarayoni holatini alohida tekshiring. Tiklangach, tekshiruvni
takrorlang.
