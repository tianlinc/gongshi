import.meta.env = {"BASE_URL": "/", "DEV": true, "MODE": "development", "PROD": false, "SSR": false, "VITE_ADMIN_PROXY_PATH": "http://localhost:9999", "VITE_API_URL": "/api", "VITE_AUTO_TENANT": "false", "VITE_IS_MICRO": "true", "VITE_OAUTH2_MOBILE_CLIENT": "app:app", "VITE_OAUTH2_PASSWORD_CLIENT": "pig:pig", "VITE_OAUTH2_SOCIAL_CLIENT": "social:social", "VITE_OPEN": "false", "VITE_PORT": "8888", "VITE_PUBLIC_PATH": "/", "VITE_PWD_ENC_KEY": "pigxpigxpigxpigx", "VITE_REQUEST_TIMEOUT": "50000", "VITE_WEBSOCKET_ENABLE": "true"};const qs = !__vite__cjsImport3_qs.__esModule ? __vite__cjsImport3_qs : __vite__cjsImport3_qs.default;import axios from "/node_modules/.vite/deps/axios.js?v=7268baed";
import { Local, Session, STORAGE_KEYS } from "/src/utils/storage.ts";
import { useMessageBox } from "/src/hooks/message.ts";
import __vite__cjsImport3_qs from "/node_modules/.vite/deps/qs.js?v=e5c76b0c";
import other from "/src/utils/other.ts";
import { wrapEncryption, encryptRequestParams, decrypt } from "/src/utils/apiCrypto.ts";

import { baseURL } from "/src/utils/globalProperties.ts";
// å¸¸ç¨header
export let CommonHeaderEnum = /* @__PURE__ */ function(CommonHeaderEnum) {
	CommonHeaderEnum["TENANT_ID"] = "TENANT-ID";
	CommonHeaderEnum["ENC_FLAG"] = "Enc-Flag";
	CommonHeaderEnum["AUTHORIZATION"] = "Authorization";
	CommonHeaderEnum["VERSION"] = "VERSION";
	return CommonHeaderEnum;
}({});
/**
* åå»ºå¹¶éç½®ä¸ä¸ª Axios å®ä¾å¯¹è±¡
*/
const service = axios.create({
	baseURL,
	timeout: Number(import.meta.env.VITE_REQUEST_TIMEOUT) || 5e4,
	paramsSerializer: { serialize: (params) => {
		return qs.stringify(params, { arrayFormat: "repeat" });
	} }
});
/**
* Axiosè¯·æ±æ¦æªå¨ï¼å¯¹è¯·æ±è¿è¡å¤ç
* 1. åºåågetè¯·æ±åæ°
* 2. ç»ä¸å¢å AuthorizationåTENANT-IDè¯·æ±å¤´
* 3. èªå¨ééåä½ãå¾®æå¡æ¶æä¸åçURL
* @param config AxiosRequestConfigå¯¹è±¡ï¼åå«è¯·æ±éç½®ä¿¡æ¯
*/
service.interceptors.request.use((config) => {
	// ç»ä¸å¢å Authorizationè¯·æ±å¤´, skipToken è·³è¿å¢å token
	const token = Session.getToken();
	if (token && !config.headers?.skipToken) {
		config.headers["Authorization"] = `Bearer ${token}`;
	}
	// ð´æ  token çéå­è¯è¯·æ±ç´æ¥ç­è·¯ï¼ååºå¿ 424 â å¨å±å¼¹æ¡æ¸ç»å½ â æ­»å¾ªç¯ï¼2026-11-19 å®è¯ï¼
	// å¸ååºæ¯=æ°çªå£å·å¯å¨æ¶ sysMessage è½®è¯¢æ¢è·ï¼ãauth ç½ååè¯·æ±ç§å¸¸æ¾è¡ã
	if (!token && !config.headers?.skipToken && !String(config.url || "").includes("/auth/")) {
		return Promise.reject({
			msg: "no-session",
			noSession: true
		});
	}
	// ç»ä¸å¢å TENANT-IDè¯·æ±å¤´, skipTenant è·³è¿å¢å ç§æ·ID
	const tenantId = Session.getTenant();
	if (tenantId && !config.headers?.skipTenant) {
		config.headers["TENANT-ID"] = tenantId;
	}
	// å¢å  gray_version è¯·æ±å¤´
	const version = import.meta.env.VITE_GRAY_VERSION;
	if (version) {
		config.headers["VERSION"] = version;
	}
	// è¯·æ±æ¥æå å¯ ï¼å¦æè¯·æ±å¤´ä¸­ä¸åå« ENC_FLAG ï¼ false åå å¯
	if (config.data && !config.headers["Enc-Flag"]) {
		config.data = wrapEncryption(config.data);
	}
	// å¦ææ¯ GET ï¼å å¯ config.param çæ¯ä¸ä¸ªåæ°ï¼å¹¶URLencode
	if (config.method === "get" && config.params) {
		config.params = encryptRequestParams(config.params);
	}
	// èªå¨ééåä½åå¾®æå¡æ¶æä¸åçURL
	config.url = other.adaptationUrl(config.url);
	// å¤çå®æ¯ï¼è¿åconfigå¯¹è±¡
	return config;
}, (error) => {
	// å¯¹è¯·æ±éè¯¯è¿è¡å¤ç
	return Promise.reject(error);
});
/**
* ååºæ¦æªå¨å¤çå½æ°
* @param response ååºç»æ
* @returns å¦æååºæåï¼åè¿åååºçdataå±æ§ï¼å¦åï¼æåºéè¯¯æèæ§è¡å¶ä»æä½
*/
const handleResponse = (response) => {
	if (response.data.code === 1) {
		throw response.data;
	}
	// éå¯¹å¯æè¿åè§£å¯
	if (response.data.encryption) {
		response.data = decrypt(response.data.encryption);
		return response.data;
	}
	return response.data;
};
/**
* æ·»å  Axios çååºæ¦æªå¨ï¼ç¨äºå¨å±ååºç»æå¤ç
*/
service.interceptors.response.use(handleResponse, (error) => {
	const status = Number(error.response?.status) || 200;
	if (status === 423) {
		return Promise.reject({ msg: "\"æ¼ç¤ºç¯å¢ï¼ä»ä¾é¢è§\"" });
	}
	if (status === 424) {
		// ð´å token ç«å³å¤±æ + é²å¹¶åå¼¹æ¡é£æ´ï¼2026-11-23 ç»å½é¡µå¡æ­»æ ¹å â ï¼
		// token ä¸æ¸åè·¯ç±å®å«æ¯è½®éå¥é½å¸¦å token åè¯·æ±å 424ï¼
		if (!window.__token424Shown) {
			window.__token424Shown = true;
			Session.clear();
			useMessageBox().confirm("ä»¤çç¶æå·²è¿æï¼è¯·ç¹å»éæ°ç»å½").then(() => {
				window.__token424Shown = false;
				window.location.href = "/";
			});
		}
		// ð´å¿é¡» rejectï¼2026-11-23 æ ¹å â¡ï¼ï¼ä¸ reject æ¶è°ç¨æ¹ await æ¿ undefined å½"æå"
		// â initBackEndControlRoutes éé»ç»æ â å®å« next éå¥ â å¾®ä»»å¡é£æ´å¡æ­»
		return Promise.reject({
			msg: "ä»¤çç¶æå·²è¿æ",
			tokenExpired: true
		});
	}
	if (status === 426) {
		useMessageBox().confirm("ç§æ·ç¶æå·²è¿æï¼è¯·èç³»ç®¡çå").then(() => {
			Session.clear();
			Local.remove(STORAGE_KEYS.TENANT_ID);
			window.location.href = "/";
			return;
		});
	}
	// éå¯¹å¯æè¿åè§£å¯
	if (error.response?.data?.encryption) {
		error.response.data = decrypt(error.response?.data.encryption);
	}
	const responseData = error.response?.data;
	if (responseData && typeof responseData === "object" && !Array.isArray(responseData)) {
		// ç½å³/æå¡å¼å¸¸ååºä½ (å¦ Spring é»è®¤ {timestamp,status,error,path}) å¯è½æ  msg å­æ®µï¼ååºè¡¥é»è®¤æç¤ºé¿åé¡µé¢éé»
		return Promise.reject({
			...responseData,
			msg: responseData.msg || `è¯·æ±å¤±è´¥(${status})`,
			httpStatus: status
		});
	}
	return Promise.reject({
		msg: typeof responseData === "string" ? responseData : error.message,
		httpStatus: status
	});
});
// å¯¼åº axios å®ä¾
export default service;

//# sourceMappingURL=data:application/json;base64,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O0NBR0EsSUFBSSxNQUFNLFVBQVUsTUFBTSxZQUFZO0VBQ3JDLE1BQU0sU0FBUyxPQUFPLFFBQVEsTUFBTSxVQUFVLEtBQUssVUFBVTtDQUM5RDtDQUVBLE1BQU0sZUFBZSxNQUFNLFVBQVU7Q0FDckMsSUFBSSxnQkFBZ0IsT0FBTyxpQkFBaUIsWUFBWSxDQUFDLE1BQU0sUUFBUSxZQUFZLEdBQUc7O0VBRXJGLE9BQU8sUUFBUSxPQUFPO0dBQUUsR0FBRztHQUFjLEtBQUssYUFBYSxPQUFPLFFBQVEsT0FBTztHQUFJLFlBQVk7RUFBTyxDQUFDO0NBQzFHO0NBQ0EsT0FBTyxRQUFRLE9BQU87RUFBRSxLQUFLLE9BQU8saUJBQWlCLFdBQVcsZUFBZSxNQUFNO0VBQVMsWUFBWTtDQUFPLENBQUM7QUFDbkgsQ0FBQzs7QUFHRCxlQUFlIiwibmFtZXMiOltdLCJpZ25vcmVMaXN0IjpbXSwic291cmNlcyI6WyJyZXF1ZXN0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbImltcG9ydCBheGlvcywgeyBBeGlvc0luc3RhbmNlLCBBeGlvc1Jlc3BvbnNlLCBJbnRlcm5hbEF4aW9zUmVxdWVzdENvbmZpZyB9IGZyb20gJ2F4aW9zJztcclxuaW1wb3J0IHsgTG9jYWwsIFNlc3Npb24sIFNUT1JBR0VfS0VZUyB9IGZyb20gJy9AL3V0aWxzL3N0b3JhZ2UnO1xyXG5pbXBvcnQgeyB1c2VNZXNzYWdlQm94IH0gZnJvbSAnL0AvaG9va3MvbWVzc2FnZSc7XHJcbmltcG9ydCBxcyBmcm9tICdxcyc7XHJcbmltcG9ydCBvdGhlciBmcm9tICcuL290aGVyJztcclxuaW1wb3J0IHsgd3JhcEVuY3J5cHRpb24sIGVuY3J5cHRSZXF1ZXN0UGFyYW1zLCBkZWNyeXB0IH0gZnJvbSAnLi9hcGlDcnlwdG8nO1xyXG5cclxuLy8g5bi455SoaGVhZGVyXHJcbmV4cG9ydCBlbnVtIENvbW1vbkhlYWRlckVudW0ge1xyXG5cdCdURU5BTlRfSUQnID0gJ1RFTkFOVC1JRCcsXHJcblx0J0VOQ19GTEFHJyA9ICdFbmMtRmxhZycsXHJcblx0J0FVVEhPUklaQVRJT04nID0gJ0F1dGhvcml6YXRpb24nLFxyXG5cdCdWRVJTSU9OJyA9ICdWRVJTSU9OJyxcclxufVxyXG5cclxuLyoqXHJcbiAqIOWIm+W7uuW5tumFjee9ruS4gOS4qiBBeGlvcyDlrp7kvovlr7nosaFcclxuICovXHJcbmNvbnN0IHNlcnZpY2U6IEF4aW9zSW5zdGFuY2UgPSBheGlvcy5jcmVhdGUoe1xyXG5cdGJhc2VVUkwsXHJcblx0dGltZW91dDogTnVtYmVyKGltcG9ydC5tZXRhLmVudi5WSVRFX1JFUVVFU1RfVElNRU9VVCkgfHwgNTAwMDAsIC8vIOWFqOWxgOi2heaXtuaXtumXtO+8iOWPr+mAmui/hy5lbnbphY3nva7vvIlcclxuXHRwYXJhbXNTZXJpYWxpemVyOiB7XHJcblx0XHRzZXJpYWxpemU6IChwYXJhbXM6IGFueSkgPT4ge1xyXG5cdFx0XHRyZXR1cm4gcXMuc3RyaW5naWZ5KHBhcmFtcywgeyBhcnJheUZvcm1hdDogJ3JlcGVhdCcgfSk7XHJcblx0XHR9LFxyXG5cdH0sXHJcbn0pO1xyXG5cclxuLyoqXHJcbiAqIEF4aW9z6K+35rGC5oum5oiq5Zmo77yM5a+56K+35rGC6L+b6KGM5aSE55CGXHJcbiAqIDEuIOW6j+WIl+WMlmdldOivt+axguWPguaVsFxyXG4gKiAyLiDnu5/kuIDlop7liqBBdXRob3JpemF0aW9u5ZKMVEVOQU5ULUlE6K+35rGC5aS0XHJcbiAqIDMuIOiHquWKqOmAgumFjeWNleS9k+OAgeW+ruacjeWKoeaetuaehOS4jeWQjOeahFVSTFxyXG4gKiBAcGFyYW0gY29uZmlnIEF4aW9zUmVxdWVzdENvbmZpZ+Wvueixoe+8jOWMheWQq+ivt+axgumFjee9ruS/oeaBr1xyXG4gKi9cclxuc2VydmljZS5pbnRlcmNlcHRvcnMucmVxdWVzdC51c2UoXHJcblx0KGNvbmZpZzogSW50ZXJuYWxBeGlvc1JlcXVlc3RDb25maWcpID0+IHtcclxuXHJcblx0XHQvLyDnu5/kuIDlop7liqBBdXRob3JpemF0aW9u6K+35rGC5aS0LCBza2lwVG9rZW4g6Lez6L+H5aKe5YqgdG9rZW5cclxuXHRcdGNvbnN0IHRva2VuID0gU2Vzc2lvbi5nZXRUb2tlbigpO1xyXG5cdFx0aWYgKHRva2VuICYmICFjb25maWcuaGVhZGVycz8uc2tpcFRva2VuKSB7XHJcblx0XHRcdGNvbmZpZy5oZWFkZXJzIVtDb21tb25IZWFkZXJFbnVtLkFVVEhPUklaQVRJT05dID0gYEJlYXJlciAke3Rva2VufWA7XHJcblx0XHR9XHJcblx0XHQvLyDwn5S05pegIHRva2VuIOeahOmcgOWHreivgeivt+axguebtOaOpeefrei3r++8muWPkeWHuuW/hSA0MjQg4oaSIOWFqOWxgOW8ueahhua4heeZu+W9lSDihpIg5q275b6q546v77yIMjAyNi0xMS0xOSDlrp7or4HvvJtcclxuXHRcdC8vIOWFuOWei+WcuuaZrz3mlrDnqpflj6PlhrflkK/liqjml7Ygc3lzTWVzc2FnZSDova7or6LmiqLot5HvvInjgIJhdXRoIOeZveWQjeWNleivt+axgueFp+W4uOaUvuihjOOAglxyXG5cdFx0aWYgKCF0b2tlbiAmJiAhY29uZmlnLmhlYWRlcnM/LnNraXBUb2tlbiAmJiAhU3RyaW5nKGNvbmZpZy51cmwgfHwgJycpLmluY2x1ZGVzKCcvYXV0aC8nKSkge1xyXG5cdFx0XHRyZXR1cm4gUHJvbWlzZS5yZWplY3QoeyBtc2c6ICduby1zZXNzaW9uJywgbm9TZXNzaW9uOiB0cnVlIH0pIGFzIGFueTtcclxuXHRcdH1cclxuXHJcblx0XHQvLyDnu5/kuIDlop7liqBURU5BTlQtSUTor7fmsYLlpLQsIHNraXBUZW5hbnQg6Lez6L+H5aKe5Yqg56ef5oi3SURcclxuXHRcdGNvbnN0IHRlbmFudElkID0gU2Vzc2lvbi5nZXRUZW5hbnQoKTtcclxuXHRcdGlmICh0ZW5hbnRJZCAmJiAhY29uZmlnLmhlYWRlcnM/LnNraXBUZW5hbnQpIHtcclxuXHRcdFx0Y29uZmlnLmhlYWRlcnMhW0NvbW1vbkhlYWRlckVudW0uVEVOQU5UX0lEXSA9IHRlbmFudElkO1xyXG5cdFx0fVxyXG5cclxuXHRcdC8vIOWinuWKoCBncmF5X3ZlcnNpb24g6K+35rGC5aS0XHJcblx0XHRjb25zdCB2ZXJzaW9uID0gaW1wb3J0Lm1ldGEuZW52LlZJVEVfR1JBWV9WRVJTSU9OO1xyXG5cdFx0aWYgKHZlcnNpb24pIHtcclxuXHRcdFx0Y29uZmlnLmhlYWRlcnMhW0NvbW1vbkhlYWRlckVudW0uVkVSU0lPTl0gPSB2ZXJzaW9uO1xyXG5cdFx0fVxyXG5cclxuXHRcdC8vIOivt+axguaKpeaWh+WKoOWvhiDvvIzlpoLmnpzor7fmsYLlpLTkuK3kuI3ljIXlkKsgRU5DX0ZMQUcg77yaIGZhbHNlIOWImeWKoOWvhlxyXG5cdFx0aWYgKGNvbmZpZy5kYXRhICYmICFjb25maWcuaGVhZGVycyFbQ29tbW9uSGVhZGVyRW51bS5FTkNfRkxBR10pIHtcclxuXHRcdFx0Y29uZmlnLmRhdGEgPSB3cmFwRW5jcnlwdGlvbihjb25maWcuZGF0YSk7XHJcblx0XHR9XHJcblxyXG5cdFx0Ly8g5aaC5p6c5pivIEdFVCDvvIzliqDlr4YgY29uZmlnLnBhcmFtIOeahOavj+S4gOS4quWPguaVsO+8jOW5tlVSTGVuY29kZVxyXG5cdFx0aWYgKGNvbmZpZy5tZXRob2QgPT09ICdnZXQnICYmIGNvbmZpZy5wYXJhbXMpIHtcclxuXHRcdFx0Y29uZmlnLnBhcmFtcyA9IGVuY3J5cHRSZXF1ZXN0UGFyYW1zKGNvbmZpZy5wYXJhbXMpO1xyXG5cdFx0fVxyXG5cclxuXHRcdC8vIOiHquWKqOmAgumFjeWNleS9k+WSjOW+ruacjeWKoeaetuaehOS4jeWQjOeahFVSTFxyXG5cdFx0Y29uZmlnLnVybCA9IG90aGVyLmFkYXB0YXRpb25VcmwoY29uZmlnLnVybCk7XHJcblxyXG5cdFx0Ly8g5aSE55CG5a6M5q+V77yM6L+U5ZueY29uZmln5a+56LGhXHJcblx0XHRyZXR1cm4gY29uZmlnO1xyXG5cdH0sXHJcblx0KGVycm9yKSA9PiB7XHJcblx0XHQvLyDlr7nor7fmsYLplJnor6/ov5vooYzlpITnkIZcclxuXHRcdHJldHVybiBQcm9taXNlLnJlamVjdChlcnJvcik7XHJcblx0fVxyXG4pO1xyXG5cclxuLyoqXHJcbiAqIOWTjeW6lOaLpuaIquWZqOWkhOeQhuWHveaVsFxyXG4gKiBAcGFyYW0gcmVzcG9uc2Ug5ZON5bqU57uT5p6cXHJcbiAqIEByZXR1cm5zIOWmguaenOWTjeW6lOaIkOWKn++8jOWImei/lOWbnuWTjeW6lOeahGRhdGHlsZ7mgKfvvJvlkKbliJnvvIzmipvlh7rplJnor6/miJbogIXmiafooYzlhbbku5bmk43kvZxcclxuICovXHJcbmNvbnN0IGhhbmRsZVJlc3BvbnNlID0gKHJlc3BvbnNlOiBBeGlvc1Jlc3BvbnNlPGFueT4pID0+IHtcclxuXHRpZiAocmVzcG9uc2UuZGF0YS5jb2RlID09PSAxKSB7XHJcblx0XHR0aHJvdyByZXNwb25zZS5kYXRhO1xyXG5cdH1cclxuXHJcblx0Ly8g6ZKI5a+55a+G5paH6L+U5Zue6Kej5a+GXHJcblx0aWYgKHJlc3BvbnNlLmRhdGEuZW5jcnlwdGlvbikge1xyXG5cdFx0cmVzcG9uc2UuZGF0YSA9IGRlY3J5cHQocmVzcG9uc2UuZGF0YS5lbmNyeXB0aW9uKTtcclxuXHRcdHJldHVybiByZXNwb25zZS5kYXRhO1xyXG5cdH1cclxuXHJcblx0cmV0dXJuIHJlc3BvbnNlLmRhdGE7XHJcbn07XHJcblxyXG4vKipcclxuICog5re75YqgIEF4aW9zIOeahOWTjeW6lOaLpuaIquWZqO+8jOeUqOS6juWFqOWxgOWTjeW6lOe7k+aenOWkhOeQhlxyXG4gKi9cclxuc2VydmljZS5pbnRlcmNlcHRvcnMucmVzcG9uc2UudXNlKGhhbmRsZVJlc3BvbnNlLCAoZXJyb3IpID0+IHtcclxuXHRjb25zdCBzdGF0dXMgPSBOdW1iZXIoZXJyb3IucmVzcG9uc2U/LnN0YXR1cykgfHwgMjAwO1xyXG5cdGlmIChzdGF0dXMgPT09IDQyMykge1xyXG5cdFx0cmV0dXJuIFByb21pc2UucmVqZWN0KHsgbXNnOiAnXCLmvJTnpLrnjq/looPvvIzku4XkvpvpooTop4hcIicgfSk7XHJcblx0fVxyXG5cclxuXHRpZiAoc3RhdHVzID09PSA0MjQpIHtcclxuXHRcdC8vIPCflLTlnY8gdG9rZW4g56uL5Y2z5aSx5pWIICsg6Ziy5bm25Y+R5by55qGG6aOO5pq077yIMjAyNi0xMS0yMyDnmbvlvZXpobXljaHmrbvmoLnlm6DikaDvvJpcclxuXHRcdC8vIHRva2VuIOS4jea4heWImei3r+eUseWuiOWNq+avj+i9rumHjeWFpemDveW4puWdjyB0b2tlbiDlho3or7fmsYLlho0gNDI077yJXHJcblx0XHRpZiAoISh3aW5kb3cgYXMgYW55KS5fX3Rva2VuNDI0U2hvd24pIHtcclxuXHRcdFx0KHdpbmRvdyBhcyBhbnkpLl9fdG9rZW40MjRTaG93biA9IHRydWU7XHJcblx0XHRcdFNlc3Npb24uY2xlYXIoKTtcclxuXHRcdFx0dXNlTWVzc2FnZUJveCgpXHJcblx0XHRcdFx0LmNvbmZpcm0oJ+S7pOeJjOeKtuaAgeW3sui/h+acn++8jOivt+eCueWHu+mHjeaWsOeZu+W9lScpXHJcblx0XHRcdFx0LnRoZW4oKCkgPT4ge1xyXG5cdFx0XHRcdFx0KHdpbmRvdyBhcyBhbnkpLl9fdG9rZW40MjRTaG93biA9IGZhbHNlO1xyXG5cdFx0XHRcdFx0d2luZG93LmxvY2F0aW9uLmhyZWYgPSAnLyc7IC8vIOWOu+eZu+W9lemhtVxyXG5cdFx0XHRcdH0pO1xyXG5cdFx0fVxyXG5cdFx0Ly8g8J+UtOW/hemhuyByZWplY3TvvIgyMDI2LTExLTIzIOagueWboOKRoe+8ie+8muS4jSByZWplY3Qg5pe26LCD55So5pa5IGF3YWl0IOaLvyB1bmRlZmluZWQg5b2TXCLmiJDlip9cIlxyXG5cdFx0Ly8g4oaSIGluaXRCYWNrRW5kQ29udHJvbFJvdXRlcyDpnZnpu5jnu5PmnZ8g4oaSIOWuiOWNqyBuZXh0IOmHjeWFpSDihpIg5b6u5Lu75Yqh6aOO5pq05Y2h5q27XHJcblx0XHRyZXR1cm4gUHJvbWlzZS5yZWplY3QoeyBtc2c6ICfku6TniYznirbmgIHlt7Lov4fmnJ8nLCB0b2tlbkV4cGlyZWQ6IHRydWUgfSk7XHJcblx0fVxyXG5cclxuXHRpZiAoc3RhdHVzID09PSA0MjYpIHtcclxuXHRcdHVzZU1lc3NhZ2VCb3goKVxyXG5cdFx0XHQuY29uZmlybSgn56ef5oi354q25oCB5bey6L+H5pyf77yM6K+36IGU57O7566h55CG5ZGYJylcclxuXHRcdFx0LnRoZW4oKCkgPT4ge1xyXG5cdFx0XHRcdFNlc3Npb24uY2xlYXIoKTsgLy8g5riF6Zmk5rWP6KeI5Zmo5YWo6YOo5Li05pe257yT5a2YXHJcblx0XHRcdFx0TG9jYWwucmVtb3ZlKFNUT1JBR0VfS0VZUy5URU5BTlRfSUQpO1xyXG5cdFx0XHRcdHdpbmRvdy5sb2NhdGlvbi5ocmVmID0gJy8nOyAvLyDljrvnmbvlvZXpobVcclxuXHRcdFx0XHRyZXR1cm47XHJcblx0XHRcdH0pO1xyXG5cdH1cclxuXHJcblx0Ly8g6ZKI5a+55a+G5paH6L+U5Zue6Kej5a+GXHJcblx0aWYgKGVycm9yLnJlc3BvbnNlPy5kYXRhPy5lbmNyeXB0aW9uKSB7XHJcblx0XHRlcnJvci5yZXNwb25zZS5kYXRhID0gZGVjcnlwdChlcnJvci5yZXNwb25zZT8uZGF0YS5lbmNyeXB0aW9uKTtcclxuXHR9XHJcblxyXG5cdGNvbnN0IHJlc3BvbnNlRGF0YSA9IGVycm9yLnJlc3BvbnNlPy5kYXRhO1xyXG5cdGlmIChyZXNwb25zZURhdGEgJiYgdHlwZW9mIHJlc3BvbnNlRGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkocmVzcG9uc2VEYXRhKSkge1xyXG5cdFx0Ly8g572R5YWzL+acjeWKoeW8guW4uOWTjeW6lOS9kyAo5aaCIFNwcmluZyDpu5jorqQge3RpbWVzdGFtcCxzdGF0dXMsZXJyb3IscGF0aH0pIOWPr+iDveaXoCBtc2cg5a2X5q6177yM5YWc5bqV6KGl6buY6K6k5o+Q56S66YG/5YWN6aG16Z2i6Z2Z6buYXHJcblx0XHRyZXR1cm4gUHJvbWlzZS5yZWplY3QoeyAuLi5yZXNwb25zZURhdGEsIG1zZzogcmVzcG9uc2VEYXRhLm1zZyB8fCBg6K+35rGC5aSx6LSlKCR7c3RhdHVzfSlgLCBodHRwU3RhdHVzOiBzdGF0dXMgfSk7XHJcblx0fVxyXG5cdHJldHVybiBQcm9taXNlLnJlamVjdCh7IG1zZzogdHlwZW9mIHJlc3BvbnNlRGF0YSA9PT0gJ3N0cmluZycgPyByZXNwb25zZURhdGEgOiBlcnJvci5tZXNzYWdlLCBodHRwU3RhdHVzOiBzdGF0dXMgfSk7XHJcbn0pO1xyXG5cclxuLy8g5a+85Ye6IGF4aW9zIOWunuS+i1xyXG5leHBvcnQgZGVmYXVsdCBzZXJ2aWNlO1xyXG4iXSwiZmlsZSI6IkQ6L3BpZ3gtcHJvamVjdC9yZWZhY3Rvci11aS9zcmMvdXRpbHMvcmVxdWVzdC50cyJ9