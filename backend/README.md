# CollabCircle Backend

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

NestJS API backed by Prisma ORM and Neon PostgreSQL.

## Project setup

```bash
npm install
Copy-Item .env.example .env
npm run prisma:generate
npm run start:dev
```

Set `DATABASE_URL` to the Neon pooled connection and `DIRECT_URL` to the direct
connection before running migrations:

```bash
npm run prisma:migrate:dev -- --name init
```

The initial endpoints are `GET /api/health` and `GET /api/health/database`.

## Boloy AI gateway

The Boloy module keeps the provider boundary on the server. The frontend calls
the NestJS routes below, while NestJS forwards requests to the configured Boloy
service with the server-only `BOLOY_INTERNAL_TOKEN`:

- `POST /api/boloy/chat`
- `POST /api/boloy/chat/stream`
- `GET /api/boloy/health`
- `GET /api/boloy/ready`

Add the following values to `.env`:

```dotenv
BOLOY_BASE_URL=https://boloy.onrender.com
BOLOY_INTERNAL_TOKEN=replace-with-server-only-token
BOLOY_ORGANIZATION_ID=collabcircle
BOLOY_TIMEOUT_MS=120000
FRONTEND_ORIGINS=http://localhost:3000,https://your-frontend.example
```

Never expose `BOLOY_INTERNAL_TOKEN` through a `NEXT_PUBLIC_*` variable or commit
it to source control. The gateway validates message size, language, conversation
ids, and history length, applies a per-IP chat rate limit, limits JSON bodies to
64 KB, and returns provider failures as safe API errors. Conversation history is
anonymous and remains in the browser; it is not persisted by this backend.

For a production deployment, set the environment values in the host’s secret
manager, restrict CORS to the real frontend origin, and verify both health
endpoints after deploy. Knowledge-base uploads and document deletion are
intentionally not public routes and should be performed by an authorized
operator through the Boloy service.

## eLearn API

The account-based learning system provides:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/elearn/courses`
- `GET /api/elearn/courses/:slug`
- `GET /api/elearn/courses/:slug/enrollment`
- `POST /api/elearn/courses/:slug/enrollment`
- `POST /api/elearn/courses/:slug/lessons/:lessonId/complete`
- `GET /api/elearn/courses/:slug/certificate`

Run `npm run db:seed` after migrations to populate the course catalog from the
frontend course content.

For Render, use `npm run build` as the build command and `npm run start:prod` as
the start command. Add the production database and CORS environment variables.

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
