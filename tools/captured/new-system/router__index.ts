const NProgress = !__vite__cjsImport1_nprogress.__esModule ? __vite__cjsImport1_nprogress : __vite__cjsImport1_nprogress.default;import { createRouter, createWebHashHistory } from "/node_modules/.vite/deps/vue-router.js?v=9f3ba2ee";
import __vite__cjsImport1_nprogress from "/node_modules/.vite/deps/nprogress.js?v=a1352045";
import "/node_modules/nprogress/nprogress.css";
import pinia from "/src/stores/index.ts";
import { storeToRefs } from "/node_modules/.vite/deps/pinia.js?v=9f3ba2ee";
import { useKeepALiveNames } from "/src/stores/keepAliveNames.ts";
import { useRoutesList } from "/src/stores/routesList.ts";
import { Session } from "/src/utils/storage.ts";
import { staticRoutes, notFoundAndNoPower } from "/src/router/route.ts";
import { initBackEndControlRoutes } from "/src/router/backEnd.ts";
/**
* 1ãåç«¯æ§å¶è·¯ç±æ¶ï¼isRequestRoutes ä¸º falseï¼éè¦å rolesï¼éè¦èµ° setFilterRoute æ¹æ³ã
* 2ãåç«¯æ§å¶è·¯ç±æ¶ï¼isRequestRoutes ä¸º trueï¼ä¸éè¦å rolesï¼ä¸éè¦èµ° setFilterRoute æ¹æ³ï¼ï¼
* ç¸å³æ¹æ³å·²æè§£å°å¯¹åºç `backEnd.ts` ä¸ `frontEnd.ts`ï¼ä»ä»¬äºä¸å½±åï¼ä¸éè¦åæ¶æ¹ 2 ä¸ªæä»¶ï¼ã
* ç¹å«è¯´æï¼
* 1ãåç«¯æ§å¶ï¼è·¯ç±èåç±åç«¯å»åï¼æ èåç®¡ççé¢ï¼æè§è²ç®¡ççé¢ï¼ï¼è§è²ç®¡çä¸­æ roles å±æ§ï¼éè¿åå° userInfo ä¸­ã
* 2ãåç«¯æ§å¶ï¼è·¯ç±èåç±åç«¯è¿åï¼æèåç®¡ççé¢ãæè§è²ç®¡ççé¢ï¼
*/
/**
* åå»ºä¸ä¸ªå¯ä»¥è¢« Vue åºç¨ç¨åºä½¿ç¨çè·¯ç±å®ä¾
* @method createRouter(options: RouterOptions): Router
* @link åèï¼https://next.router.vuejs.org/zh/api/#createrouter
*/
export const router = createRouter({
	history: createWebHashHistory(),
	/**
	* è¯´æï¼
	* 1ãnotFoundAndNoPower é»è®¤æ·»å  404ã401 çé¢ï¼é²æ­¢ä¸ç´æç¤º No match found for location with path 'xxx'
	* 2ãbackEnd.ts(åç«¯æ§å¶è·¯ç±)ãfrontEnd.ts(åç«¯æ§å¶è·¯ç±) ä¸­ä¹éè¦å  notFoundAndNoPower 404ã401 çé¢ã
	*    é²æ­¢ 404ã401 ä¸å¨ layout å¸å±ä¸­ï¼ä¸è®¾ç½®çè¯ï¼404ã401 çé¢å°å¨å±æ¾ç¤º
	*/
	routes: [...notFoundAndNoPower, ...staticRoutes]
});
/**
* è·¯ç±å¤çº§åµå¥æ°ç»å¤çæä¸ç»´æ°ç»
* @param arr ä¼ å¥è·¯ç±èåæ°æ®æ°ç»
* @returns è¿åå¤çåçä¸ç»´è·¯ç±èåæ°ç»
*/
export function formatFlatteningRoutes(arr) {
	if (arr.length <= 0) return false;
	for (let i = 0; i < arr.length; i++) {
		if (arr[i].children) {
			arr = arr.slice(0, i + 1).concat(arr[i].children, arr.slice(i + 1));
		}
	}
	return arr;
}
/**
* ä¸ç»´æ°ç»å¤çæå¤çº§åµå¥æ°ç»ï¼åªä¿çäºçº§ï¼ä¹å°±æ¯äºçº§ä»¥ä¸å¨é¨å¤çæåªæäºçº§ï¼keep-alive æ¯æäºçº§ç¼å­ï¼
* @description isKeepAlive å¤ç `name` å¼ï¼è¿è¡ç¼å­ãé¡¶çº§å³é­ï¼å¨é¨ä¸ç¼å­
* @link åèï¼https://v3.cn.vuejs.org/api/built-in-components.html#keep-alive
* @param arr å¤çåçä¸ç»´è·¯ç±èåæ°ç»
* @returns è¿åå°ä¸ç»´æ°ç»éæ°å¤çæ `å®ä¹å¨æè·¯ç±ï¼baseRoutesï¼` çæ ¼å¼
*/
export function formatTwoStageRoutes(arr) {
	if (arr.length <= 0) return false;
	const newArr = [];
	const cacheList = [];
	arr.forEach((v) => {
		if (v.path === "/") {
			newArr.push({
				component: v.component,
				name: v.name,
				path: v.path,
				redirect: v.redirect,
				meta: v.meta,
				children: []
			});
		} else {
			// å¤æ­æ¯å¦æ¯å¨æè·¯ç±ï¼xx/:id/:nameï¼ï¼ç¨äº tagsView ç­ä¸­ä½¿ç¨
			if (v.path.indexOf("/:") > -1) {
				v.meta["isDynamic"] = true;
				v.meta["isDynamicPath"] = v.path;
			}
			newArr[0].children.push({ ...v });
			// å­ name å¼ï¼keep-alive ä¸­ include ä½¿ç¨ï¼å®ç°è·¯ç±çç¼å­
			// è·¯å¾ï¼/@/layout/routerView/parent.vue
			if (newArr[0].meta.isKeepAlive && v.meta.isKeepAlive) {
				cacheList.push(v.name);
				const stores = useKeepALiveNames(pinia);
				stores.setCacheKeepAlive(cacheList);
			}
		}
	});
	return newArr;
}
// è·¯ç±å è½½å
router.beforeEach(async (to, _from, next) => {
	// æ£æµå¹¶å¤ç URL ä¸­ç access_tokenï¼æ¯æä»»æé¡µé¢æºå¸¦ token è®¿é®ï¼
	const accessTokenRedirect = handleAccessTokenFromUrl(to);
	if (accessTokenRedirect) {
		next(accessTokenRedirect);
		return;
	}
	NProgress.configure({ showSpinner: false });
	if (to.name) NProgress.start();
	const token = Session.getToken();
	if (to.meta.isAuth !== undefined && !to.meta.isAuth) {
		next();
		NProgress.done();
	} else {
		if (!token) {
			next(`/login?redirect=${to.path}&params=${JSON.stringify(to.query ? to.query : to.params)}`);
			Session.clear();
			NProgress.done();
		} else if (token && to.path === "/login") {
			next("/home");
			NProgress.done();
		} else {
			const storesRoutesList = useRoutesList(pinia);
			const { routesList } = storeToRefs(storesRoutesList);
			if (routesList.value.length === 0) {
				// åç«¯æ§å¶è·¯ç±ï¼è·¯ç±æ°æ®åå§åï¼é²æ­¢å·æ°æ¶ä¸¢å¤±
				// ð´å¤±è´¥(false)å¿é¡»æ­é¾è·³ loginï¼2026-11-23 ç»å½é¡µå¡æ­»ï¼åå§åéé»å¤±è´¥æ¶
				// next({path}) éå¥å®å«âååå§åâ424 å¾®ä»»å¡é£æ´æ éå¾ªç¯ï¼
				const ok = await initBackEndControlRoutes();
				if (ok === false) {
					Session.clear();
					next(`/login?redirect=${to.path}&params=${JSON.stringify(to.query ? to.query : to.params)}`);
					NProgress.done();
					return;
				}
				next({
					path: to.path,
					query: to.query
				});
			} else {
				next();
			}
		}
	}
});
/**
* å¤ç URL ä¸­ç access_token åæ°
* @description æ£æµå¹¶å¤ç URL ä¸­ç access_tokenï¼æ¯æä»»æé¡µé¢æºå¸¦ token è®¿é®
* @param to ç®æ è·¯ç±
* @returns å¦ææ£æµå° token è¿åæ¸çä»¤çåçéå®åç®æ ï¼å¦åè¿å undefined
*/
function handleAccessTokenFromUrl(to) {
	const accessToken = getFirstQueryValue(to.query.access_token);
	if (!accessToken) return undefined;
	// æ¸é¤æ§ä¼è¯
	Session.clear();
	// ä¿å­æ°ç token å° Session
	Session.set("token", accessToken);
	// å¦æ URL ä¸­è¿æ refresh_tokenï¼ä¹ä¸å¹¶ä¿å­
	const refreshToken = getFirstQueryValue(to.query.refresh_token);
	if (refreshToken) {
		Session.set("refresh_token", refreshToken);
	}
	// ç§»é¤ URL ä¸­çä»¤çåæ°ååå°åé¡µé¢ï¼æ¯æç§»å¨ç«¯ webview ä¸æ¬¡ç´è¾¾ã
	const nextQuery = { ...to.query };
	delete nextQuery.access_token;
	delete nextQuery.refresh_token;
	return {
		path: to.path,
		query: nextQuery,
		replace: true
	};
}
/**
* æåè·¯ç± query åæ°çå­ç¬¦ä¸²å¼
* @description Vue Router ç LocationQuery åè®¸åååæ°éå¤ï¼ç±»åä¸º string | null | (string | null)[]ã
* ç´æ¥ as string æ­è¨å¨æ°ç»æåµä¸ä¼ä¿çåå§æ°ç»ï¼å¯¼è´åç»­å­ç¬¦ä¸²æä½éé»åºéï¼
* æ­¤å½æ°ç»ä¸åé¦ä¸ªå­ç¬¦ä¸²å¼ï¼å¼å®¹åå¼åå¤å¼ä¸¤ç§å½¢å¼ã
* @param value query ä¸­æä¸ªåæ°çåå§å¼
* @returns é¦ä¸ªå­ç¬¦ä¸²å¼ï¼ä¸å­å¨æéå­ç¬¦ä¸²æ¶è¿åç©ºå­ç¬¦ä¸²
*/
function getFirstQueryValue(value) {
	if (Array.isArray(value)) {
		const firstValue = value[0];
		return typeof firstValue === "string" ? firstValue : "";
	}
	return typeof value === "string" ? value : "";
}
// è·¯ç±å è½½å
router.afterEach(() => {
	NProgress.done();
});
// å¯¼åºè·¯ç±
export default router;

//# sourceMappingURL=data:application/json;base64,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QUFPO0tBQ2pCLFFBQVEsTUFBTTtLQUNkLEtBQUssbUJBQW1CLEdBQUcsS0FBSyxVQUFVLEtBQUssVUFBVSxHQUFHLFFBQVEsR0FBRyxRQUFRLEdBQUcsTUFBTSxHQUFHO0tBQzNGLFVBQVUsS0FBSztLQUNmO0lBQ0Q7SUFDQSxLQUFLO0tBQUUsTUFBTSxHQUFHO0tBQU0sT0FBTyxHQUFHO0lBQU0sQ0FBQztHQUN4QyxPQUFPO0lBQ04sS0FBSztHQUNOO0VBQ0Q7Q0FDRjtBQUNELENBQUM7Ozs7Ozs7QUFRRCxTQUFTLHlCQUF5QixJQUEyRDtDQUM1RixNQUFNLGNBQWMsbUJBQW1CLEdBQUcsTUFBTSxZQUFZO0NBQzVELElBQUksQ0FBQyxhQUFhLE9BQU87O0NBR3pCLFFBQVEsTUFBTTs7Q0FHZCxRQUFRLElBQUksU0FBUyxXQUFXOztDQUdoQyxNQUFNLGVBQWUsbUJBQW1CLEdBQUcsTUFBTSxhQUFhO0NBQzlELElBQUksY0FBYztFQUNqQixRQUFRLElBQUksaUJBQWlCLFlBQVk7Q0FDMUM7O0NBR0EsTUFBTSxZQUFZLEVBQUUsR0FBRyxHQUFHLE1BQU07Q0FDaEMsT0FBTyxVQUFVO0NBQ2pCLE9BQU8sVUFBVTtDQUVqQixPQUFPO0VBQ04sTUFBTSxHQUFHO0VBQ1QsT0FBTztFQUNQLFNBQVM7Q0FDVjtBQUNEOzs7Ozs7Ozs7QUFVQSxTQUFTLG1CQUFtQixPQUF3QjtDQUNuRCxJQUFJLE1BQU0sUUFBUSxLQUFLLEdBQUc7RUFDekIsTUFBTSxhQUFhLE1BQU07RUFDekIsT0FBTyxPQUFPLGVBQWUsV0FBVyxhQUFhO0NBQ3REO0NBQ0EsT0FBTyxPQUFPLFVBQVUsV0FBVyxRQUFRO0FBQzVDOztBQUlBLE9BQU8sZ0JBQWdCO0NBQ3RCLFVBQVUsS0FBSztBQUNoQixDQUFDOztBQUdELGVBQWUiLCJuYW1lcyI6W10sInNvdXJjZXMiOlsiaW5kZXgudHMiXSwidmVyc2lvbiI6Mywic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHR5cGUgeyBSb3V0ZUxvY2F0aW9uTm9ybWFsaXplZCwgUm91dGVMb2NhdGlvblJhdyB9IGZyb20gJ3Z1ZS1yb3V0ZXInO1xyXG5pbXBvcnQgeyBjcmVhdGVSb3V0ZXIsIGNyZWF0ZVdlYkhhc2hIaXN0b3J5IH0gZnJvbSAndnVlLXJvdXRlcic7XHJcbmltcG9ydCBOUHJvZ3Jlc3MgZnJvbSAnbnByb2dyZXNzJztcclxuaW1wb3J0ICducHJvZ3Jlc3MvbnByb2dyZXNzLmNzcyc7XHJcbmltcG9ydCBwaW5pYSBmcm9tICcvQC9zdG9yZXMvaW5kZXgnO1xyXG5pbXBvcnQgeyBzdG9yZVRvUmVmcyB9IGZyb20gJ3BpbmlhJztcclxuaW1wb3J0IHsgdXNlS2VlcEFMaXZlTmFtZXMgfSBmcm9tICcvQC9zdG9yZXMva2VlcEFsaXZlTmFtZXMnO1xyXG5pbXBvcnQgeyB1c2VSb3V0ZXNMaXN0IH0gZnJvbSAnL0Avc3RvcmVzL3JvdXRlc0xpc3QnO1xyXG5pbXBvcnQgeyBTZXNzaW9uIH0gZnJvbSAnL0AvdXRpbHMvc3RvcmFnZSc7XHJcbmltcG9ydCB7IHN0YXRpY1JvdXRlcywgbm90Rm91bmRBbmROb1Bvd2VyIH0gZnJvbSAnL0Avcm91dGVyL3JvdXRlJztcclxuaW1wb3J0IHsgaW5pdEJhY2tFbmRDb250cm9sUm91dGVzIH0gZnJvbSAnL0Avcm91dGVyL2JhY2tFbmQnO1xyXG5cclxuLyoqXHJcbiAqIDHjgIHliY3nq6/mjqfliLbot6/nlLHml7bvvJppc1JlcXVlc3RSb3V0ZXMg5Li6IGZhbHNl77yM6ZyA6KaB5YaZIHJvbGVz77yM6ZyA6KaB6LWwIHNldEZpbHRlclJvdXRlIOaWueazleOAglxyXG4gKiAy44CB5ZCO56uv5o6n5Yi26Lev55Sx5pe277yaaXNSZXF1ZXN0Um91dGVzIOS4uiB0cnVl77yM5LiN6ZyA6KaB5YaZIHJvbGVz77yM5LiN6ZyA6KaB6LWwIHNldEZpbHRlclJvdXRlIOaWueazle+8ie+8jFxyXG4gKiDnm7jlhbPmlrnms5Xlt7Lmi4bop6PliLDlr7nlupTnmoQgYGJhY2tFbmQudHNgIOS4jiBgZnJvbnRFbmQudHNg77yI5LuW5Lus5LqS5LiN5b2x5ZON77yM5LiN6ZyA6KaB5ZCM5pe25pS5IDIg5Liq5paH5Lu277yJ44CCXHJcbiAqIOeJueWIq+ivtOaYju+8mlxyXG4gKiAx44CB5YmN56uv5o6n5Yi277ya6Lev55Sx6I+c5Y2V55Sx5YmN56uv5Y675YaZ77yI5peg6I+c5Y2V566h55CG55WM6Z2i77yM5pyJ6KeS6Imy566h55CG55WM6Z2i77yJ77yM6KeS6Imy566h55CG5Lit5pyJIHJvbGVzIOWxnuaAp++8jOmcgOi/lOWbnuWIsCB1c2VySW5mbyDkuK3jgIJcclxuICogMuOAgeWQjuerr+aOp+WItu+8mui3r+eUseiPnOWNleeUseWQjuerr+i/lOWbnu+8iOacieiPnOWNleeuoeeQhueVjOmdouOAgeacieinkuiJsueuoeeQhueVjOmdou+8iVxyXG4gKi9cclxuXHJcbi8qKlxyXG4gKiDliJvlu7rkuIDkuKrlj6/ku6XooqsgVnVlIOW6lOeUqOeoi+W6j+S9v+eUqOeahOi3r+eUseWunuS+i1xyXG4gKiBAbWV0aG9kIGNyZWF0ZVJvdXRlcihvcHRpb25zOiBSb3V0ZXJPcHRpb25zKTogUm91dGVyXHJcbiAqIEBsaW5rIOWPguiAg++8mmh0dHBzOi8vbmV4dC5yb3V0ZXIudnVlanMub3JnL3poL2FwaS8jY3JlYXRlcm91dGVyXHJcbiAqL1xyXG5leHBvcnQgY29uc3Qgcm91dGVyID0gY3JlYXRlUm91dGVyKHtcclxuXHRoaXN0b3J5OiBjcmVhdGVXZWJIYXNoSGlzdG9yeSgpLFxyXG5cdC8qKlxyXG5cdCAqIOivtOaYju+8mlxyXG5cdCAqIDHjgIFub3RGb3VuZEFuZE5vUG93ZXIg6buY6K6k5re75YqgIDQwNOOAgTQwMSDnlYzpnaLvvIzpmLLmraLkuIDnm7Tmj5DnpLogTm8gbWF0Y2ggZm91bmQgZm9yIGxvY2F0aW9uIHdpdGggcGF0aCAneHh4J1xyXG5cdCAqIDLjgIFiYWNrRW5kLnRzKOWQjuerr+aOp+WItui3r+eUsSnjgIFmcm9udEVuZC50cyjliY3nq6/mjqfliLbot6/nlLEpIOS4reS5n+mcgOimgeWKoCBub3RGb3VuZEFuZE5vUG93ZXIgNDA044CBNDAxIOeVjOmdouOAglxyXG5cdCAqICAgIOmYsuatoiA0MDTjgIE0MDEg5LiN5ZyoIGxheW91dCDluIPlsYDkuK3vvIzkuI3orr7nva7nmoTor53vvIw0MDTjgIE0MDEg55WM6Z2i5bCG5YWo5bGP5pi+56S6XHJcblx0ICovXHJcblx0cm91dGVzOiBbLi4ubm90Rm91bmRBbmROb1Bvd2VyLCAuLi5zdGF0aWNSb3V0ZXNdLFxyXG59KTtcclxuXHJcbi8qKlxyXG4gKiDot6/nlLHlpJrnuqfltYzlpZfmlbDnu4TlpITnkIbmiJDkuIDnu7TmlbDnu4RcclxuICogQHBhcmFtIGFyciDkvKDlhaXot6/nlLHoj5zljZXmlbDmja7mlbDnu4RcclxuICogQHJldHVybnMg6L+U5Zue5aSE55CG5ZCO55qE5LiA57u06Lev55Sx6I+c5Y2V5pWw57uEXHJcbiAqL1xyXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0RmxhdHRlbmluZ1JvdXRlcyhhcnI6IGFueSkge1xyXG5cdGlmIChhcnIubGVuZ3RoIDw9IDApIHJldHVybiBmYWxzZTtcclxuXHRmb3IgKGxldCBpID0gMDsgaSA8IGFyci5sZW5ndGg7IGkrKykge1xyXG5cdFx0aWYgKGFycltpXS5jaGlsZHJlbikge1xyXG5cdFx0XHRhcnIgPSBhcnIuc2xpY2UoMCwgaSArIDEpLmNvbmNhdChhcnJbaV0uY2hpbGRyZW4sIGFyci5zbGljZShpICsgMSkpO1xyXG5cdFx0fVxyXG5cdH1cclxuXHRyZXR1cm4gYXJyO1xyXG59XHJcblxyXG4vKipcclxuICog5LiA57u05pWw57uE5aSE55CG5oiQ5aSa57qn5bWM5aWX5pWw57uE77yI5Y+q5L+d55WZ5LqM57qn77ya5Lmf5bCx5piv5LqM57qn5Lul5LiK5YWo6YOo5aSE55CG5oiQ5Y+q5pyJ5LqM57qn77yMa2VlcC1hbGl2ZSDmlK/mjIHkuoznuqfnvJPlrZjvvIlcclxuICogQGRlc2NyaXB0aW9uIGlzS2VlcEFsaXZlIOWkhOeQhiBgbmFtZWAg5YC877yM6L+b6KGM57yT5a2Y44CC6aG257qn5YWz6Zet77yM5YWo6YOo5LiN57yT5a2YXHJcbiAqIEBsaW5rIOWPguiAg++8mmh0dHBzOi8vdjMuY24udnVlanMub3JnL2FwaS9idWlsdC1pbi1jb21wb25lbnRzLmh0bWwja2VlcC1hbGl2ZVxyXG4gKiBAcGFyYW0gYXJyIOWkhOeQhuWQjueahOS4gOe7tOi3r+eUseiPnOWNleaVsOe7hFxyXG4gKiBAcmV0dXJucyDov5Tlm57lsIbkuIDnu7TmlbDnu4Tph43mlrDlpITnkIbmiJAgYOWumuS5ieWKqOaAgei3r+eUse+8iGJhc2VSb3V0ZXPvvIlgIOeahOagvOW8j1xyXG4gKi9cclxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdFR3b1N0YWdlUm91dGVzKGFycjogYW55KSB7XHJcblx0aWYgKGFyci5sZW5ndGggPD0gMCkgcmV0dXJuIGZhbHNlO1xyXG5cdGNvbnN0IG5ld0FycjogYW55ID0gW107XHJcblx0Y29uc3QgY2FjaGVMaXN0OiBBcnJheTxzdHJpbmc+ID0gW107XHJcblx0YXJyLmZvckVhY2goKHY6IGFueSkgPT4ge1xyXG5cdFx0aWYgKHYucGF0aCA9PT0gJy8nKSB7XHJcblx0XHRcdG5ld0Fyci5wdXNoKHsgY29tcG9uZW50OiB2LmNvbXBvbmVudCwgbmFtZTogdi5uYW1lLCBwYXRoOiB2LnBhdGgsIHJlZGlyZWN0OiB2LnJlZGlyZWN0LCBtZXRhOiB2Lm1ldGEsIGNoaWxkcmVuOiBbXSB9KTtcclxuXHRcdH0gZWxzZSB7XHJcblx0XHRcdC8vIOWIpOaWreaYr+WQpuaYr+WKqOaAgei3r+eUse+8iHh4LzppZC86bmFtZe+8ie+8jOeUqOS6jiB0YWdzVmlldyDnrYnkuK3kvb/nlKhcclxuXHRcdFx0aWYgKHYucGF0aC5pbmRleE9mKCcvOicpID4gLTEpIHtcclxuXHRcdFx0XHR2Lm1ldGFbJ2lzRHluYW1pYyddID0gdHJ1ZTtcclxuXHRcdFx0XHR2Lm1ldGFbJ2lzRHluYW1pY1BhdGgnXSA9IHYucGF0aDtcclxuXHRcdFx0fVxyXG5cdFx0XHRuZXdBcnJbMF0uY2hpbGRyZW4ucHVzaCh7IC4uLnYgfSk7XHJcblx0XHRcdC8vIOWtmCBuYW1lIOWAvO+8jGtlZXAtYWxpdmUg5LitIGluY2x1ZGUg5L2/55So77yM5a6e546w6Lev55Sx55qE57yT5a2YXHJcblx0XHRcdC8vIOi3r+W+hO+8mi9AL2xheW91dC9yb3V0ZXJWaWV3L3BhcmVudC52dWVcclxuXHRcdFx0aWYgKG5ld0FyclswXS5tZXRhLmlzS2VlcEFsaXZlICYmIHYubWV0YS5pc0tlZXBBbGl2ZSkge1xyXG5cdFx0XHRcdGNhY2hlTGlzdC5wdXNoKHYubmFtZSk7XHJcblx0XHRcdFx0Y29uc3Qgc3RvcmVzID0gdXNlS2VlcEFMaXZlTmFtZXMocGluaWEpO1xyXG5cdFx0XHRcdHN0b3Jlcy5zZXRDYWNoZUtlZXBBbGl2ZShjYWNoZUxpc3QpO1xyXG5cdFx0XHR9XHJcblx0XHR9XHJcblx0fSk7XHJcblx0cmV0dXJuIG5ld0FycjtcclxufVxyXG5cclxuXHJcbi8vIOi3r+eUseWKoOi9veWJjVxyXG5yb3V0ZXIuYmVmb3JlRWFjaChhc3luYyAodG8sIF9mcm9tLCBuZXh0KSA9PiB7XHJcblx0Ly8g5qOA5rWL5bm25aSE55CGIFVSTCDkuK3nmoQgYWNjZXNzX3Rva2Vu77yI5pSv5oyB5Lu75oSP6aG16Z2i5pC65bimIHRva2VuIOiuv+mXru+8iVxyXG5cdGNvbnN0IGFjY2Vzc1Rva2VuUmVkaXJlY3QgPSBoYW5kbGVBY2Nlc3NUb2tlbkZyb21VcmwodG8pO1xyXG5cdGlmIChhY2Nlc3NUb2tlblJlZGlyZWN0KSB7XHJcblx0XHRuZXh0KGFjY2Vzc1Rva2VuUmVkaXJlY3QpO1xyXG5cdFx0cmV0dXJuO1xyXG5cdH1cclxuXHJcblx0TlByb2dyZXNzLmNvbmZpZ3VyZSh7IHNob3dTcGlubmVyOiBmYWxzZSB9KTtcclxuXHRpZiAodG8ubmFtZSkgTlByb2dyZXNzLnN0YXJ0KCk7XHJcblx0Y29uc3QgdG9rZW4gPSBTZXNzaW9uLmdldFRva2VuKCk7XHJcblx0aWYgKHRvLm1ldGEuaXNBdXRoICE9PSB1bmRlZmluZWQgJiYgIXRvLm1ldGEuaXNBdXRoKSB7XHJcblx0XHRuZXh0KCk7XHJcblx0XHROUHJvZ3Jlc3MuZG9uZSgpO1xyXG5cdH0gZWxzZSB7XHJcblx0XHRpZiAoIXRva2VuKSB7XHJcblx0XHRcdG5leHQoYC9sb2dpbj9yZWRpcmVjdD0ke3RvLnBhdGh9JnBhcmFtcz0ke0pTT04uc3RyaW5naWZ5KHRvLnF1ZXJ5ID8gdG8ucXVlcnkgOiB0by5wYXJhbXMpfWApO1xyXG5cdFx0XHRTZXNzaW9uLmNsZWFyKCk7XHJcblx0XHRcdE5Qcm9ncmVzcy5kb25lKCk7XHJcblx0XHR9IGVsc2UgaWYgKHRva2VuICYmIHRvLnBhdGggPT09ICcvbG9naW4nKSB7XHJcblx0XHRcdG5leHQoJy9ob21lJyk7XHJcblx0XHRcdE5Qcm9ncmVzcy5kb25lKCk7XHJcblx0XHRcdH0gZWxzZSB7XHJcblx0XHRcdFx0Y29uc3Qgc3RvcmVzUm91dGVzTGlzdCA9IHVzZVJvdXRlc0xpc3QocGluaWEpO1xyXG5cdFx0XHRcdGNvbnN0IHsgcm91dGVzTGlzdCB9ID0gc3RvcmVUb1JlZnMoc3RvcmVzUm91dGVzTGlzdCk7XHJcblx0XHRcdFx0aWYgKHJvdXRlc0xpc3QudmFsdWUubGVuZ3RoID09PSAwKSB7XHJcblx0XHRcdFx0XHQvLyDlkI7nq6/mjqfliLbot6/nlLHvvJrot6/nlLHmlbDmja7liJ3lp4vljJbvvIzpmLLmraLliLfmlrDml7bkuKLlpLFcclxuXHRcdFx0XHRcdC8vIPCflLTlpLHotKUoZmFsc2Up5b+F6aG75pat6ZO+6LezIGxvZ2lu77yIMjAyNi0xMS0yMyDnmbvlvZXpobXljaHmrbvvvJrliJ3lp4vljJbpnZnpu5jlpLHotKXml7ZcclxuXHRcdFx0XHRcdC8vIG5leHQoe3BhdGh9KSDph43lhaXlrojljavihpLlho3liJ3lp4vljJbihpI0MjQg5b6u5Lu75Yqh6aOO5pq05peg6ZmQ5b6q546v77yJXHJcblx0XHRcdFx0XHRjb25zdCBvayA9IGF3YWl0IGluaXRCYWNrRW5kQ29udHJvbFJvdXRlcygpO1xyXG5cdFx0XHRcdFx0aWYgKG9rID09PSBmYWxzZSkge1xyXG5cdFx0XHRcdFx0XHRTZXNzaW9uLmNsZWFyKCk7XHJcblx0XHRcdFx0XHRcdG5leHQoYC9sb2dpbj9yZWRpcmVjdD0ke3RvLnBhdGh9JnBhcmFtcz0ke0pTT04uc3RyaW5naWZ5KHRvLnF1ZXJ5ID8gdG8ucXVlcnkgOiB0by5wYXJhbXMpfWApO1xyXG5cdFx0XHRcdFx0XHROUHJvZ3Jlc3MuZG9uZSgpO1xyXG5cdFx0XHRcdFx0XHRyZXR1cm47XHJcblx0XHRcdFx0XHR9XHJcblx0XHRcdFx0XHRuZXh0KHsgcGF0aDogdG8ucGF0aCwgcXVlcnk6IHRvLnF1ZXJ5IH0pO1xyXG5cdFx0XHRcdH0gZWxzZSB7XHJcblx0XHRcdFx0XHRuZXh0KCk7XHJcblx0XHRcdFx0fVxyXG5cdFx0XHR9XHJcblx0fVxyXG59KTtcclxuXHJcbi8qKlxyXG4gKiDlpITnkIYgVVJMIOS4reeahCBhY2Nlc3NfdG9rZW4g5Y+C5pWwXHJcbiAqIEBkZXNjcmlwdGlvbiDmo4DmtYvlubblpITnkIYgVVJMIOS4reeahCBhY2Nlc3NfdG9rZW7vvIzmlK/mjIHku7vmhI/pobXpnaLmkLrluKYgdG9rZW4g6K6/6ZeuXHJcbiAqIEBwYXJhbSB0byDnm67moIfot6/nlLFcclxuICogQHJldHVybnMg5aaC5p6c5qOA5rWL5YiwIHRva2VuIOi/lOWbnua4heeQhuS7pOeJjOWQjueahOmHjeWumuWQkeebruagh++8jOWQpuWImei/lOWbniB1bmRlZmluZWRcclxuICovXHJcbmZ1bmN0aW9uIGhhbmRsZUFjY2Vzc1Rva2VuRnJvbVVybCh0bzogUm91dGVMb2NhdGlvbk5vcm1hbGl6ZWQpOiBSb3V0ZUxvY2F0aW9uUmF3IHwgdW5kZWZpbmVkIHtcclxuXHRjb25zdCBhY2Nlc3NUb2tlbiA9IGdldEZpcnN0UXVlcnlWYWx1ZSh0by5xdWVyeS5hY2Nlc3NfdG9rZW4pO1xyXG5cdGlmICghYWNjZXNzVG9rZW4pIHJldHVybiB1bmRlZmluZWQ7XHJcblxyXG5cdC8vIOa4hemZpOaXp+S8muivnVxyXG5cdFNlc3Npb24uY2xlYXIoKTtcclxuXHJcblx0Ly8g5L+d5a2Y5paw55qEIHRva2VuIOWIsCBTZXNzaW9uXHJcblx0U2Vzc2lvbi5zZXQoJ3Rva2VuJywgYWNjZXNzVG9rZW4pO1xyXG5cclxuXHQvLyDlpoLmnpwgVVJMIOS4rei/mOaciSByZWZyZXNoX3Rva2Vu77yM5Lmf5LiA5bm25L+d5a2YXHJcblx0Y29uc3QgcmVmcmVzaFRva2VuID0gZ2V0Rmlyc3RRdWVyeVZhbHVlKHRvLnF1ZXJ5LnJlZnJlc2hfdG9rZW4pO1xyXG5cdGlmIChyZWZyZXNoVG9rZW4pIHtcclxuXHRcdFNlc3Npb24uc2V0KCdyZWZyZXNoX3Rva2VuJywgcmVmcmVzaFRva2VuKTtcclxuXHR9XHJcblxyXG5cdC8vIOenu+mZpCBVUkwg5Lit55qE5Luk54mM5Y+C5pWw5ZCO5Zue5Yiw5Y6f6aG16Z2i77yM5pSv5oyB56e75Yqo56uvIHdlYnZpZXcg5LiA5qyh55u06L6+44CCXHJcblx0Y29uc3QgbmV4dFF1ZXJ5ID0geyAuLi50by5xdWVyeSB9O1xyXG5cdGRlbGV0ZSBuZXh0UXVlcnkuYWNjZXNzX3Rva2VuO1xyXG5cdGRlbGV0ZSBuZXh0UXVlcnkucmVmcmVzaF90b2tlbjtcclxuXHJcblx0cmV0dXJuIHtcclxuXHRcdHBhdGg6IHRvLnBhdGgsXHJcblx0XHRxdWVyeTogbmV4dFF1ZXJ5LFxyXG5cdFx0cmVwbGFjZTogdHJ1ZSxcclxuXHR9O1xyXG59XHJcblxyXG4vKipcclxuICog5o+Q5Y+W6Lev55SxIHF1ZXJ5IOWPguaVsOeahOWtl+espuS4suWAvFxyXG4gKiBAZGVzY3JpcHRpb24gVnVlIFJvdXRlciDnmoQgTG9jYXRpb25RdWVyeSDlhYHorrjlkIzlkI3lj4LmlbDph43lpI3vvIznsbvlnovkuLogc3RyaW5nIHwgbnVsbCB8IChzdHJpbmcgfCBudWxsKVtd44CCXHJcbiAqIOebtOaOpSBhcyBzdHJpbmcg5pat6KiA5Zyo5pWw57uE5oOF5Ya15LiL5Lya5L+d55WZ5Y6f5aeL5pWw57uE77yM5a+86Ie05ZCO57ut5a2X56ym5Liy5pON5L2c6Z2Z6buY5Ye66ZSZ77ybXHJcbiAqIOatpOWHveaVsOe7n+S4gOWPlummluS4quWtl+espuS4suWAvO+8jOWFvOWuueWNleWAvOWSjOWkmuWAvOS4pOenjeW9ouW8j+OAglxyXG4gKiBAcGFyYW0gdmFsdWUgcXVlcnkg5Lit5p+Q5Liq5Y+C5pWw55qE5Y6f5aeL5YC8XHJcbiAqIEByZXR1cm5zIOmmluS4quWtl+espuS4suWAvO+8m+S4jeWtmOWcqOaIlumdnuWtl+espuS4suaXtui/lOWbnuepuuWtl+espuS4slxyXG4gKi9cclxuZnVuY3Rpb24gZ2V0Rmlyc3RRdWVyeVZhbHVlKHZhbHVlOiB1bmtub3duKTogc3RyaW5nIHtcclxuXHRpZiAoQXJyYXkuaXNBcnJheSh2YWx1ZSkpIHtcclxuXHRcdGNvbnN0IGZpcnN0VmFsdWUgPSB2YWx1ZVswXTtcclxuXHRcdHJldHVybiB0eXBlb2YgZmlyc3RWYWx1ZSA9PT0gJ3N0cmluZycgPyBmaXJzdFZhbHVlIDogJyc7XHJcblx0fVxyXG5cdHJldHVybiB0eXBlb2YgdmFsdWUgPT09ICdzdHJpbmcnID8gdmFsdWUgOiAnJztcclxufVxyXG5cclxuXHJcbi8vIOi3r+eUseWKoOi9veWQjlxyXG5yb3V0ZXIuYWZ0ZXJFYWNoKCgpID0+IHtcclxuXHROUHJvZ3Jlc3MuZG9uZSgpO1xyXG59KTtcclxuXHJcbi8vIOWvvOWHuui3r+eUsVxyXG5leHBvcnQgZGVmYXVsdCByb3V0ZXI7XHJcbiJdfQ==