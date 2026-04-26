import { Express } from 'express';
import { openApiSpec } from './openapi';

const swaggerHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Collectify API Docs</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css" />
  <style>body { margin: 0; }</style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    const basePath = window.location.href.replace(/\\/docs.*$/, '');

    fetch(basePath + '/openapi.json')
      .then(r => r.json())
      .then(spec => {
        spec.servers = [{ url: basePath, description: 'Current server' }];
        SwaggerUIBundle({
          spec,
          dom_id: '#swagger-ui',
          presets: [SwaggerUIBundle.presets.apis, SwaggerUIBundle.SwaggerUIStandalonePreset],
          layout: 'BaseLayout',
          deepLinking: true,
        });
      });
  </script>
</body>
</html>`;

export function mountSwagger(app: Express): void {
  app.get('/openapi.json', (_req, res) => res.json(openApiSpec));
  app.get('/docs', (_req, res) => res.send(swaggerHtml));
}
