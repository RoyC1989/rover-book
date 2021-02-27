const { env } = require('process');

const handler = async (event) => {
  try {
    const axios = require('axios').default;
    const rover = event.queryStringParameters.rover || 'Curiosity';
    const roverManifestResponse = await axios.get(`https://api.nasa.gov/mars-photos/api/v1/manifests/${rover}`, {
      params: {
        api_key: env.NASA_API_KEY
      }
    });

    console.log(`Key uses remaining: ${roverManifestResponse.headers['x-ratelimit-remaining']}/${roverManifestResponse.headers['x-ratelimit-limit']}.`)

    return {
      statusCode: roverManifestResponse.status,
      body: JSON.stringify(roverManifestResponse.data)
    }
  } catch (error) {
    return { statusCode: 500, body: error.toString() }
  }
}

module.exports = { handler }
