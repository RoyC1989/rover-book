const { env } = require('process');

const handler = async (event) => {
  try {
    const axios = require('axios').default;
    const rover = event.queryStringParameters.rover;
    const sol = event.queryStringParameters.sol;
    const roverManifestResponse = await axios.get(`https://api.nasa.gov/mars-photos/api/v1//rovers/${rover}/photos`, {
      params: {
        api_key: env.NASA_API_KEY,
        sol: sol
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
