import { Application } from 'jsr:@oak/oak/application';
import { Router } from 'jsr:@oak/oak/router';
import { oakCors } from 'https://deno.land/x/cors@v1.2.2/mod.ts';
import data from './data.json' with { type: 'json' };

const router = new Router();
router
  .get('/', (context) => {
    context.response.body = 'Welcome to dinosaur API!';
  })
  .get('/api', (context) => {
    context.response.body = data;
  })
  .get('/api/:dinosaur', (context) => {
    if (context?.params?.dinosaur) {
      const found = data.find((item) => item.name.toLowerCase() === context.params.dinosaur.toLowerCase());
      if (found) {
        context.response.body = found;
      } else {
        context.response.body = 'No dinosaurs found.';
      }
    }
  });

const app = new Application();
// TODO: Set up CI/CD to generate env file with "ENV=prod"
if (Deno.env.get('ENV') !== 'prod') app.use(oakCors()); // Enable CORS for All Routes while not in prod
app.use(router.routes());
app.use(router.allowedMethods());

await app.listen({ port: 8000 });
