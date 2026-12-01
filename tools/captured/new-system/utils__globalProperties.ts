import.meta.env = {"BASE_URL": "/", "DEV": true, "MODE": "development", "PROD": false, "SSR": false, "VITE_ADMIN_PROXY_PATH": "http://localhost:9999", "VITE_API_URL": "/api", "VITE_AUTO_TENANT": "false", "VITE_IS_MICRO": "true", "VITE_OAUTH2_MOBILE_CLIENT": "app:app", "VITE_OAUTH2_PASSWORD_CLIENT": "pig:pig", "VITE_OAUTH2_SOCIAL_CLIENT": "social:social", "VITE_OPEN": "false", "VITE_PORT": "8888", "VITE_PUBLIC_PATH": "/", "VITE_PWD_ENC_KEY": "pigxpigxpigxpigx", "VITE_REQUEST_TIMEOUT": "50000", "VITE_WEBSOCKET_ENABLE": "true"};import { parseTime, parseDate, dateTimeStr, dateStr, timeStr } from "/src/utils/formatTime.ts";
export const baseURL = import.meta.env.VITE_API_URL;
// å®ä¹å¨å±å¯ä»¥ä½¿ç¨å±æ§æ¹æ³
export const properties = (app) => {
	app.config.globalProperties.parseTime = parseTime;
	app.config.globalProperties.parseDate = parseDate;
	app.config.globalProperties.dateTimeStr = dateTimeStr;
	app.config.globalProperties.dateStr = dateStr;
	app.config.globalProperties.timeStr = timeStr;
	app.config.globalProperties.baseURL = baseURL;
};

//# sourceMappingURL=data:application/json;base64,eyJtYXBwaW5ncyI6IkFBQUEsU0FBUSxXQUFXLFdBQVcsYUFBYSxTQUFTLGVBQWM7QUFHbEUsT0FBTyxNQUFNLFVBQWtCLE9BQU8sS0FBSyxJQUFJOztBQUcvQyxPQUFPLE1BQU0sY0FBYyxRQUFhO0NBQ3BDLElBQUksT0FBTyxpQkFBaUIsWUFBWTtDQUN4QyxJQUFJLE9BQU8saUJBQWlCLFlBQVk7Q0FDeEMsSUFBSSxPQUFPLGlCQUFpQixjQUFjO0NBQzFDLElBQUksT0FBTyxpQkFBaUIsVUFBVTtDQUN0QyxJQUFJLE9BQU8saUJBQWlCLFVBQVU7Q0FDdEMsSUFBSSxPQUFPLGlCQUFpQixVQUFVO0FBQzFDIiwibmFtZXMiOltdLCJzb3VyY2VzIjpbImdsb2JhbFByb3BlcnRpZXMudHMiXSwidmVyc2lvbiI6Mywic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHtwYXJzZVRpbWUsIHBhcnNlRGF0ZSwgZGF0ZVRpbWVTdHIsIGRhdGVTdHIsIHRpbWVTdHJ9IGZyb20gJy4vZm9ybWF0VGltZSc7XG5pbXBvcnQge0FwcH0gZnJvbSBcInZ1ZVwiO1xuXG5leHBvcnQgY29uc3QgYmFzZVVSTDogc3RyaW5nID0gaW1wb3J0Lm1ldGEuZW52LlZJVEVfQVBJX1VSTDtcblxuLy8g5a6a5LmJ5YWo5bGA5Y+v5Lul5L2/55So5bGe5oCn5pa55rOVXG5leHBvcnQgY29uc3QgcHJvcGVydGllcyA9IChhcHA6IEFwcCkgPT4ge1xuICAgIGFwcC5jb25maWcuZ2xvYmFsUHJvcGVydGllcy5wYXJzZVRpbWUgPSBwYXJzZVRpbWU7XG4gICAgYXBwLmNvbmZpZy5nbG9iYWxQcm9wZXJ0aWVzLnBhcnNlRGF0ZSA9IHBhcnNlRGF0ZTtcbiAgICBhcHAuY29uZmlnLmdsb2JhbFByb3BlcnRpZXMuZGF0ZVRpbWVTdHIgPSBkYXRlVGltZVN0cjtcbiAgICBhcHAuY29uZmlnLmdsb2JhbFByb3BlcnRpZXMuZGF0ZVN0ciA9IGRhdGVTdHI7XG4gICAgYXBwLmNvbmZpZy5nbG9iYWxQcm9wZXJ0aWVzLnRpbWVTdHIgPSB0aW1lU3RyO1xuICAgIGFwcC5jb25maWcuZ2xvYmFsUHJvcGVydGllcy5iYXNlVVJMID0gYmFzZVVSTDtcbn07XG4iXX0=