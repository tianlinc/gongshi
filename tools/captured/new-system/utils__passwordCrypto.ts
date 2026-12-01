import.meta.env = {"BASE_URL": "/", "DEV": true, "MODE": "development", "PROD": false, "SSR": false, "VITE_ADMIN_PROXY_PATH": "http://localhost:9999", "VITE_API_URL": "/api", "VITE_AUTO_TENANT": "false", "VITE_IS_MICRO": "true", "VITE_OAUTH2_MOBILE_CLIENT": "app:app", "VITE_OAUTH2_PASSWORD_CLIENT": "pig:pig", "VITE_OAUTH2_SOCIAL_CLIENT": "social:social", "VITE_OPEN": "false", "VITE_PORT": "8888", "VITE_PUBLIC_PATH": "/", "VITE_PWD_ENC_KEY": "pigxpigxpigxpigx", "VITE_REQUEST_TIMEOUT": "50000", "VITE_WEBSOCKET_ENABLE": "true"};const sm4 = __vite__cjsImport0_smCrypto["sm4"];import __vite__cjsImport0_smCrypto from "/node_modules/.vite/deps/sm-crypto.js?v=65818dab";
import other from "/src/utils/other.ts";
const AES = "AES";
const SM4 = "SM4";
/** SM4 å¯é¥å¿é¡»ä¸º 32 ä½ HEX å­ç¬¦ï¼è§£ç åä¸º 16 å­èï¼ï¼ä¸åç«¯çº¦æä¿æä¸è´ */
const SM4_HEX_KEY_PATTERN = /^[0-9a-fA-F]{32}$/;
/** è¯»åç»å½å¯ç å å¯ç®æ³ï¼æªéç½®æ¶é»è®¤ AESï¼ä¿çåä¸å¼å®¹ */
const getPasswordEncryptType = () => (import.meta.env.VITE_PWD_ENC_TYPE || AES).toUpperCase();
/** è¯»åç»å½å¯ç å å¯å¯é¥ï¼ææéç½®å¨ .envï¼ä¸åä¸æå»ºæ··æ·ï¼ */
const getPasswordEncryptKey = () => import.meta.env.VITE_PWD_ENC_KEY;
/**
* ç»å½å¯ç å å¯ï¼éè¦ä¸åç«¯ `security.encode-type` / `security.encode-key` ä¿æä¸è´ã
*
* - AESï¼ç­ä»·äº `other.encryption`ï¼ä½¿ç¨ 16 å­ç¬¦ UTF-8 å¯é¥ãCFB/NoPaddingï¼IV ç­äºå¯é¥ï¼
* - SM4ï¼ä½¿ç¨ sm-cryptoï¼è¦æ±å¯é¥ä¸º 32 ä½ HEX å­ç¬¦ä¸²ã
*
* @param password ç¨æ·è¾å¥çææå¯ç 
* @returns å å¯åçå¯æï¼AES ä¸º base64ï¼SM4 ä¸º hexï¼
* @throws Error å½ SM4 å¯é¥æ ¼å¼éæ³æå å¯ç±»åä¸æ¯ææ¶æåº
*/
export function encryptPassword(password) {
	const encryptType = getPasswordEncryptType();
	const encryptKey = getPasswordEncryptKey();
	if (encryptType === AES) {
		return other.encryption(password, encryptKey);
	}
	if (encryptType === SM4) {
		if (!SM4_HEX_KEY_PATTERN.test(encryptKey)) {
			throw new Error("SM4 password encryption key must be 32 hex characters");
		}
		return sm4.encrypt(password, encryptKey);
	}
	throw new Error(`Unsupported password encryption type: ${encryptType}`);
}

//# sourceMappingURL=data:application/json;base64,eyJtYXBwaW5ncyI6IkFBQUEsU0FBUyxXQUFXO0FBQ3BCLE9BQU8sV0FBVztBQUVsQixNQUFNLE1BQU07QUFDWixNQUFNLE1BQU07O0FBRVosTUFBTSxzQkFBc0I7O0FBRzVCLE1BQU0sZ0NBQWdDLE9BQU8sS0FBSyxJQUFJLHFCQUFxQixJQUFHLENBQUUsWUFBWTs7QUFHNUYsTUFBTSw4QkFBOEIsT0FBTyxLQUFLLElBQUk7Ozs7Ozs7Ozs7O0FBWXBELE9BQU8sU0FBUyxnQkFBZ0IsVUFBMEI7Q0FDekQsTUFBTSxjQUFjLHVCQUF1QjtDQUMzQyxNQUFNLGFBQWEsc0JBQXNCO0NBRXpDLElBQUksZ0JBQWdCLEtBQUs7RUFDeEIsT0FBTyxNQUFNLFdBQVcsVUFBVSxVQUFVO0NBQzdDO0NBRUEsSUFBSSxnQkFBZ0IsS0FBSztFQUN4QixJQUFJLENBQUMsb0JBQW9CLEtBQUssVUFBVSxHQUFHO0dBQzFDLE1BQU0sSUFBSSxNQUFNLHVEQUF1RDtFQUN4RTtFQUNBLE9BQU8sSUFBSSxRQUFRLFVBQVUsVUFBVTtDQUN4QztDQUVBLE1BQU0sSUFBSSxNQUFNLHlDQUF5QyxhQUFhO0FBQ3ZFIiwibmFtZXMiOltdLCJzb3VyY2VzIjpbInBhc3N3b3JkQ3J5cHRvLnRzIl0sInZlcnNpb24iOjMsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IHNtNCB9IGZyb20gJ3NtLWNyeXB0byc7XG5pbXBvcnQgb3RoZXIgZnJvbSAnL0AvdXRpbHMvb3RoZXInO1xuXG5jb25zdCBBRVMgPSAnQUVTJztcbmNvbnN0IFNNNCA9ICdTTTQnO1xuLyoqIFNNNCDlr4bpkqXlv4XpobvkuLogMzIg5L2NIEhFWCDlrZfnrKbvvIjop6PnoIHlkI7kuLogMTYg5a2X6IqC77yJ77yM5LiO5ZCO56uv57qm5p2f5L+d5oyB5LiA6Ie0ICovXG5jb25zdCBTTTRfSEVYX0tFWV9QQVRURVJOID0gL15bMC05YS1mQS1GXXszMn0kLztcblxuLyoqIOivu+WPlueZu+W9leWvhueggeWKoOWvhueul+azle+8jOacqumFjee9ruaXtum7mOiupCBBRVPvvIzkv53nlZnlkJHkuIvlhbzlrrkgKi9cbmNvbnN0IGdldFBhc3N3b3JkRW5jcnlwdFR5cGUgPSAoKSA9PiAoaW1wb3J0Lm1ldGEuZW52LlZJVEVfUFdEX0VOQ19UWVBFIHx8IEFFUykudG9VcHBlckNhc2UoKTtcblxuLyoqIOivu+WPlueZu+W9leWvhueggeWKoOWvhuWvhumSpe+8iOaYjuaWh+mFjee9ruWcqCAuZW5277yM5LiN5Y+C5LiO5p6E5bu65re35reG77yJICovXG5jb25zdCBnZXRQYXNzd29yZEVuY3J5cHRLZXkgPSAoKSA9PiBpbXBvcnQubWV0YS5lbnYuVklURV9QV0RfRU5DX0tFWTtcblxuLyoqXG4gKiDnmbvlvZXlr4bnoIHliqDlr4bvvIzpnIDopoHkuI7lkI7nq68gYHNlY3VyaXR5LmVuY29kZS10eXBlYCAvIGBzZWN1cml0eS5lbmNvZGUta2V5YCDkv53mjIHkuIDoh7TjgIJcbiAqXG4gKiAtIEFFU++8muetieS7t+S6jiBgb3RoZXIuZW5jcnlwdGlvbmDvvIzkvb/nlKggMTYg5a2X56ymIFVURi04IOWvhumSpeOAgUNGQi9Ob1BhZGRpbmfvvIxJViDnrYnkuo7lr4bpkqXvvJtcbiAqIC0gU00077ya5L2/55SoIHNtLWNyeXB0b++8jOimgeaxguWvhumSpeS4uiAzMiDkvY0gSEVYIOWtl+espuS4suOAglxuICpcbiAqIEBwYXJhbSBwYXNzd29yZCDnlKjmiLfovpPlhaXnmoTmmI7mloflr4bnoIFcbiAqIEByZXR1cm5zIOWKoOWvhuWQjueahOWvhuaWh++8iEFFUyDkuLogYmFzZTY077yMU000IOS4uiBoZXjvvIlcbiAqIEB0aHJvd3MgRXJyb3Ig5b2TIFNNNCDlr4bpkqXmoLzlvI/pnZ7ms5XmiJbliqDlr4bnsbvlnovkuI3mlK/mjIHml7bmipvlh7pcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGVuY3J5cHRQYXNzd29yZChwYXNzd29yZDogc3RyaW5nKTogc3RyaW5nIHtcblx0Y29uc3QgZW5jcnlwdFR5cGUgPSBnZXRQYXNzd29yZEVuY3J5cHRUeXBlKCk7XG5cdGNvbnN0IGVuY3J5cHRLZXkgPSBnZXRQYXNzd29yZEVuY3J5cHRLZXkoKTtcblxuXHRpZiAoZW5jcnlwdFR5cGUgPT09IEFFUykge1xuXHRcdHJldHVybiBvdGhlci5lbmNyeXB0aW9uKHBhc3N3b3JkLCBlbmNyeXB0S2V5KTtcblx0fVxuXG5cdGlmIChlbmNyeXB0VHlwZSA9PT0gU000KSB7XG5cdFx0aWYgKCFTTTRfSEVYX0tFWV9QQVRURVJOLnRlc3QoZW5jcnlwdEtleSkpIHtcblx0XHRcdHRocm93IG5ldyBFcnJvcignU000IHBhc3N3b3JkIGVuY3J5cHRpb24ga2V5IG11c3QgYmUgMzIgaGV4IGNoYXJhY3RlcnMnKTtcblx0XHR9XG5cdFx0cmV0dXJuIHNtNC5lbmNyeXB0KHBhc3N3b3JkLCBlbmNyeXB0S2V5KTtcblx0fVxuXG5cdHRocm93IG5ldyBFcnJvcihgVW5zdXBwb3J0ZWQgcGFzc3dvcmQgZW5jcnlwdGlvbiB0eXBlOiAke2VuY3J5cHRUeXBlfWApO1xufVxuIl19