window.PROJECT = {
  "repo": "lua-openresty-postgres-backend",
  "name": "Lua / OpenResty / Postgres",
  "mark": "database",
  "accent": "#365e8d",
  "soft": "#e8eef7",
  "eyebrow": "LUA / LAPIS / PGMOON",
  "title": "From an HTTP route",
  "italic": "toward a database.",
  "intro": "A work-in-progress Lua backend exploring Lapis on OpenResty, JSON helpers, and a pgmoon connection factory. A small repository with the layers still visible.",
  "tags": [
    "Work in progress",
    "Lapis routes",
    "Postgres connection scaffold"
  ],
  "figure": [
    "HTTP REQUEST",
    "LAPIS APPLICATION",
    "JSON / CONNECTION HELPERS"
  ],
  "heroCode": "GET /health\n\n{ healthcheck = \"ok\" }",
  "facts": [
    [
      "Lua",
      "APPLICATION LANGUAGE"
    ],
    [
      "Lapis",
      "ROUTING LAYER"
    ],
    [
      "pgmoon",
      "POSTGRES CLIENT"
    ],
    [
      "WIP",
      "EXPLICIT PROJECT STATUS"
    ]
  ],
  "features": [
    [
      "Read three routes.",
      "The application defines a welcome route, /health, and /json_module."
    ],
    [
      "Inspect the conversion.",
      "jsonOps wraps lua-cjson to convert Lua tables and JSON strings."
    ],
    [
      "See the next boundary.",
      "postgresOps sketches a pgmoon connection factory, but its function declaration is incomplete and must be completed before use. The current HTTP routes do not perform a database query."
    ]
  ],
  "flow": [
    "HTTP → nginx content handler",
    "Lapis application / routes",
    "JSON helpers · pgmoon scaffold"
  ],
  "code": "app:get(\"/health\", function()\n  local response = { healthcheck = \"ok\" }\n  return { status = 200, content_type = \"application/json\",\n           json = jsonOps.tableToJson(response) }\nend)",
  "codeFile": "app/app.lua",
  "start": "docker build -t lua-postgres-learning .\n# Inspect docker-entrypoint.sh and nginx configuration\n# before starting a local container.",
  "startNote": "The Dockerfile installs the historical dependency versions used by this experiment. This is a source-oriented work-in-progress, not a documented turnkey database service.",
  "scope": "There is no completed CRUD/database HTTP API in the current app.lua. The health route is a fixed response, not a database probe. Review the connection factory, default settings, and JSON handling as part of further development.",
  "sources": [
    "README.md",
    "app/app.lua",
    "app/modules/jsonOps.lua",
    "app/modules/postgresOps.lua",
    "Dockerfile"
  ],
  "demo": "lapis",
  "demoTitle": "Read the route contract.",
  "demoDescription": "Inspect a conceptual handler result taken from the application. It is a source-level preview, not a request to OpenResty or PostgreSQL.",
  "fields": [
    [
      "endpoint",
      "Application route",
      "/health",
      [
        "/",
        "/health",
        "/json_module"
      ]
    ]
  ],
  "action": "Inspect handler",
  "test": "healthcheck"
};
