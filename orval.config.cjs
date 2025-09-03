module.exports = {
  petstore: {
    input: {
      target: process.env.ORVAL_OPENAPI_URL || 'http://localhost:8000/api-docs',
    },
    output: {
      mode: 'split',
      target: 'src/api/generated',
      schemas: 'src/api/generated/model',
      client: 'axios',
      prettier: false,
      clean: true,
    },
  },
}


