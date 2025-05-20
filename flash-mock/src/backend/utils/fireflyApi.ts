import axios from "axios";
import qs from "qs";
// import { loadFireflyCredentials } from "./loadKey.ts";
// const { clientId, clientSecret, accessToken } = await loadFireflyCredentials();
// async function retrieveAccessToken() {
//   try {
//     const data = qs.stringify({
//       grant_type: "client_credentials",
//       client_id: clientId,
//       client_secret: clientSecret,
//       scope:
//         "openid,AdobeID,session,additional_info,read_organizations,firefly_api,ff_apis"
//     });

//     const response = await axios.post(
//       "https://ims-na1.adobelogin.com/ims/token/v3",
//       data,
//       {
//         headers: { "Content-Type": "application/x-www-form-urlencoded" }
//       }
//     );

//     return response.data.access_token;
//   } catch (error: any) {
//     console.error(error.response?.data || error.message);
//     throw error;
//   }
// }
// const Token = await retrieveAccessToken();
// console.log("token:", Token);

export async function generateImage(prompt: string) {
  try {
    // const headers = {
    //   "Content-Type": "application/json",
    //   Accept: "application/json",
    //   "x-api-key": clientId,
    //   Authorization: `Bearer ${accessToken}`
    // };

    // const data = {
    //   prompt: prompt
    // };

    // const config = {
    //   method: "post",
    //   url: "https://firefly-api.adobe.io/v3/images/generate",
    //   headers: headers,
    //   data: data
    // };

    // const response = await axios.request(config);
    // const imageUrl = response.data.outputs[0].image.url;

    // const imageResponse = await axios.get(imageUrl, {
    //   responseType: "arraybuffer"
    // });

    // const blob = new Blob([imageResponse.data], { type: "image/png" });
    // return blob;
  } catch (error: any) {
    console.error("Error during generateImage:", error);
    throw error;
  }
}
