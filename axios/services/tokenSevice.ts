import axios from "../axios";
import { TOKEN_ENDPOINTS } from "../endpoints/tokenEndpoints";

/**
 * Calls the refresh token API
 * Note: Error handling is done by the caller (checkRefreshToken)
 * This service should NOT handle token clearing or retries
 */
const postRefreshToken = (token: string) => {
    return axios.post(TOKEN_ENDPOINTS.token, {
        refresh: token
    }, {
        skipAuth: true  // Skip auth for refresh token requests
    });
};

export { postRefreshToken };
