import.meta.env = {"BASE_URL": "/", "DEV": true, "MODE": "development", "PROD": false, "SSR": false, "VITE_ADMIN_PROXY_PATH": "http://localhost:9999", "VITE_API_URL": "/api", "VITE_AUTO_TENANT": "false", "VITE_IS_MICRO": "true", "VITE_OAUTH2_MOBILE_CLIENT": "app:app", "VITE_OAUTH2_PASSWORD_CLIENT": "pig:pig", "VITE_OAUTH2_SOCIAL_CLIENT": "social:social", "VITE_OPEN": "false", "VITE_PORT": "8888", "VITE_PUBLIC_PATH": "/", "VITE_PWD_ENC_KEY": "pigxpigxpigxpigx", "VITE_REQUEST_TIMEOUT": "50000", "VITE_WEBSOCKET_ENABLE": "true"};const CryptoJS = ((m, n) => n || !m?.__esModule ? {	...typeof m === "object" && !Array.isArray(m) || typeof m === "function" ? m : {},	default: m} : m)(__vite__cjsImport11_cryptoJs, 0);const sm4 = __vite__cjsImport12_smCrypto["sm4"];import { nextTick } from "/node_modules/.vite/deps/vue.js?v=9f3ba2ee";
import router from "/src/router/index.ts";
import pinia from "/src/stores/index.ts";
import { storeToRefs } from "/node_modules/.vite/deps/pinia.js?v=9f3ba2ee";
import { useThemeConfig } from "/src/stores/themeConfig.ts";
import { useSiteConfig } from "/src/stores/siteConfig.ts";
import { i18n } from "/src/i18n/index.ts";
import { Local } from "/src/utils/storage.ts";
import { verifyUrl } from "/src/utils/toolsValidate.ts";
import request from "/src/utils/request.ts";
import { useMessage } from "/src/hooks/message.ts";
import __vite__cjsImport11_cryptoJs from "/node_modules/.vite/deps/crypto-js.js?v=a82ae732";
import __vite__cjsImport12_smCrypto from "/node_modules/.vite/deps/sm-crypto.js?v=65818dab";
import { validateNull } from "/src/utils/validate.ts";

import { h } from "/node_modules/.vite/deps/vue.js?v=9f3ba2ee";
/**
* è®¾ç½®æµè§å¨æ é¢å½éå
* @method const title = useTitle(); ==> title()
*/
export function useTitle() {
	const { siteConfig } = storeToRefs(useSiteConfig(pinia));
	nextTick(() => {
		const globalTitle = siteConfig.value.title;
		const webTitle = setTagsViewNameI18n(router.currentRoute.value);
		document.title = `${webTitle} - ${globalTitle}` || globalTitle;
	});
}
/**
* è®¾ç½® èªå®ä¹ tagsView åç§°ã èªå®ä¹ tagsView åç§°å½éå
* @param params è·¯ç± queryãparams ä¸­ç tagsViewName
* @returns è¿åå½å tagsViewName åç§°
*/
export function setTagsViewNameI18n(item) {
	let tagsViewName = "";
	const { query, params } = item;
	//ä¿®å¤tagsViewNameå¹éå°å¶ä»å«ä¸ååè¯çè·¯ç±
	const pattern = /^\{("(zh-cn|en|zh-tw)":"[^,]+",?){1,3}}$/;
	if (query?.tagsViewName || params?.tagsViewName) {
		if (pattern.test(query?.tagsViewName) || pattern.test(params?.tagsViewName)) {
			// å½éå
			const urlTagsParams = query?.tagsViewName && JSON.parse(query?.tagsViewName) || params?.tagsViewName && JSON.parse(params?.tagsViewName);
			tagsViewName = urlTagsParams[i18n.global.locale.value];
		} else {
			// éå½éå
			tagsViewName = query?.tagsViewName || params?.tagsViewName;
		}
	} else {
		// éèªå®ä¹ tagsView åç§°
		tagsViewName = i18n.global.t(item.meta.title || item.name);
	}
	return tagsViewName;
}
/**
* å¾çæå è½½
* @param el dom ç®æ åç´ 
* @param arr åè¡¨æ°æ®
* @description data-xxx å±æ§ç¨äºå­å¨é¡µé¢æåºç¨ç¨åºçç§æèªå®ä¹æ°æ®
*/
export const lazyImg = (el, arr) => {
	const io = new IntersectionObserver((res) => {
		res.forEach((v) => {
			if (v.isIntersecting) {
				const { img, key } = v.target.dataset;
				v.target.src = img;
				v.target.onload = () => {
					io.unobserve(v.target);
					arr[key]["loading"] = false;
				};
			}
		});
	});
	nextTick(() => {
		document.querySelectorAll(el).forEach((img) => io.observe(img));
	});
};
/**
* å¨å±ç»ä»¶å¤§å°
* @returns è¿å `window.localStorage` ä¸­è¯»åçç¼å­å¼ `globalComponentSize`
*/
export const globalComponentSize = () => {
	const stores = useThemeConfig(pinia);
	const { themeConfig } = storeToRefs(stores);
	return Local.get("themeConfig")?.globalComponentSize || themeConfig.value?.globalComponentSize;
};
/**
* å¯¹è±¡æ·±åé
* @param obj æºå¯¹è±¡
* @returns åéåçå¯¹è±¡
*/
export function deepClone(obj) {
	let newObj;
	try {
		newObj = obj.push ? [] : {};
	} catch (error) {
		newObj = {};
	}
	for (let attr in obj) {
		if (obj[attr] && typeof obj[attr] === "object") {
			newObj[attr] = deepClone(obj[attr]);
		} else {
			newObj[attr] = obj[attr];
		}
	}
	return newObj;
}
/**
* JSON å®¹éè§£æ (éæ³ JSON / ç©ºä¸²è¿å null, ä¸æå¼å¸¸)
* @param str JSON å­ç¬¦ä¸²
* @returns è§£æç»æ, å¤±è´¥è¿å null
*/
export function parseJson(str) {
	if (!str) return null;
	try {
		return JSON.parse(str);
	} catch {
		return null;
	}
}
/**
* å¤æ­æ¯å¦æ¯ç§»å¨ç«¯
*/
export function isMobile() {
	if (navigator.userAgent.match(/('phone|pad|pod|iPhone|iPod|ios|iPad|Android|Mobile|BlackBerry|IEMobile|MQQBrowser|JUC|Fennec|wOSBrowser|BrowserNG|WebOS|Symbian|Windows Phone')/i)) {
		return true;
	} else {
		return false;
	}
}
/**
* å¤æ­æ°ç»å¯¹è±¡ä¸­ææå±æ§æ¯å¦ä¸ºç©ºï¼ä¸ºç©ºåå é¤å½åè¡å¯¹è±¡
* @description @æè°¢å¤§é»
* @param list æ°ç»å¯¹è±¡
* @returns å é¤ç©ºå¼åçæ°ç»å¯¹è±¡
*/
export function handleEmpty(list) {
	const arr = [];
	for (const i in list) {
		const d = [];
		for (const j in list[i]) {
			d.push(list[i][j]);
		}
		const leng = d.filter((item) => item === "").length;
		if (leng !== d.length) {
			arr.push(list[i]);
		}
	}
	return arr;
}
/**
* æå¼å¤é¨é¾æ¥
* @param val å½åç¹å»é¡¹èå
*/
export function handleOpenLink(val) {
	router.push(val.path);
	if (verifyUrl(val.meta?.isLink)) window.open(val.meta?.isLink);
	else window.open(`${val.meta?.isLink}`);
}
/**
* æå¼å°çªå£
*/
export const openWindow = (url, title, w, h) => {
	// @ts-ignore
	const dualScreenLeft = window.screenLeft !== undefined ? window.screenLeft : screen.left;
	// @ts-ignore
	const dualScreenTop = window.screenTop !== undefined ? window.screenTop : screen.top;
	const width = window.innerWidth ? window.innerWidth : document.documentElement.clientWidth ? document.documentElement.clientWidth : screen.width;
	const height = window.innerHeight ? window.innerHeight : document.documentElement.clientHeight ? document.documentElement.clientHeight : screen.height;
	const left = width / 2 - w / 2 + dualScreenLeft;
	const top = height / 2 - h / 2 + dualScreenTop;
	return window.open(url, title, "toolbar=no, location=no, directories=no, status=no, menubar=no, scrollbars=no, resizable=yes, copyhistory=no, width=" + w + ", height=" + h + ", top=" + top + ", left=" + left);
};
/**
*å å¯å¤ç
*/
export function encryption(src, keyWord) {
	const key = CryptoJS.enc.Utf8.parse(keyWord);
	// å å¯
	var encrypted = CryptoJS.AES.encrypt(src, key, {
		iv: key,
		mode: CryptoJS.mode.CFB,
		padding: CryptoJS.pad.NoPadding
	});
	return encrypted.toString();
}
/**
*  è§£å¯
* @param {*} params åæ°åè¡¨
* @returns ææ
*/
export function decryption(src, keyWord) {
	const key = CryptoJS.enc.Utf8.parse(keyWord);
	// è§£å¯é»è¾
	var decryptd = CryptoJS.AES.decrypt(src, key, {
		iv: key,
		mode: CryptoJS.mode.CFB,
		padding: CryptoJS.pad.NoPadding
	});
	return decryptd.toString(CryptoJS.enc.Utf8);
}
/**
* SM4å å¯å¤ç
*/
export function sm4Encryption(src, keyWord) {
	return sm4.encrypt(src, keyWord);
}
/**
* SM4è§£å¯å¤ç
* @param {*} params åæ°åè¡¨
* @returns ææ
*/
export function sm4Decryption(src, keyWord) {
	return sm4.decrypt(src, keyWord);
}
/**
* Base64 å å¯
* @param {*} src  ææ
* @returns å¯æ
*/
export function base64Encrypt(src) {
	const encodedWord = CryptoJS.enc.Utf8.parse(src);
	return CryptoJS.enc.Base64.stringify(encodedWord);
}
/**
*
* @param url ç®æ ä¸è½½æ¥å£
* @param query æ¥è¯¢åæ°
* @param fileName æä»¶åç§°
* @returns {*}
*/
export function downBlobFile(url, query, fileName) {
	return request({
		url,
		method: "get",
		responseType: "blob",
		params: query
	}).then((response) => {
		handleBlobFile(response, fileName);
	});
}
/**
* blob æä»¶åå¤ç
* @param response ååºç»æ
* @returns
*/
export function handleBlobFile(response, fileName) {
	// å¤çè¿åçæä»¶æµ
	const blob = response;
	if (blob && blob.size === 0) {
		useMessage().error("åå®¹ä¸ºç©ºï¼æ æ³ä¸è½½");
		return;
	}
	const link = document.createElement("a");
	// å¼å®¹ä¸ä¸ å¥åä¸æ¯ File Blob ç±»åæåµ
	var binaryData = [];
	binaryData.push(response);
	link.href = window.URL.createObjectURL(new Blob(binaryData));
	link.download = fileName;
	document.body.appendChild(link);
	link.click();
	window.setTimeout(function() {
		// @ts-ignore
		URL.revokeObjectURL(blob);
		document.body.removeChild(link);
	}, 0);
}
/**
* è·¯ç±è·¯å¾å¹éï¼æ¯æ :param åæ°æ®µï¼
* @param pattern è·¯ç±æ¨¡å¼ï¼å¦ /lifecycle/projectConfig/:entityTypeId
* @param path å®éè·¯å¾ï¼å¦ /lifecycle/projectConfig/123
* @returns æ¯å¦å¹éï¼æ®µæ°ä¸è´ä¸éåæ°æ®µéæ®µç¸ç­ï¼
*/
export function isRoutePathMatch(pattern, path) {
	if (!pattern || !path) return false;
	if (pattern === path) return true;
	const patternSegs = pattern.split("/");
	const pathSegs = path.split("/");
	if (patternSegs.length !== pathSegs.length) return false;
	return patternSegs.every((seg, i) => seg.startsWith(":") || seg === pathSegs[i]);
}
/**
* @description çæå¯ä¸ uuid
* @return string
*/
export function generateUUID() {
	if (typeof crypto === "object") {
		if (typeof crypto.randomUUID === "function") {
			return crypto.randomUUID();
		}
		if (typeof crypto.getRandomValues === "function" && typeof Uint8Array === "function") {
			const callback = (c) => {
				const num = Number(c);
				return (num ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> num / 4).toString(16);
			};
			return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, callback);
		}
	}
	let timestamp = new Date().getTime();
	let performanceNow = typeof performance !== "undefined" && performance.now && performance.now() * 1e3 || 0;
	return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
		let random = Math.random() * 16;
		if (timestamp > 0) {
			random = (timestamp + random) % 16 | 0;
			timestamp = Math.floor(timestamp / 16);
		} else {
			random = (performanceNow + random) % 16 | 0;
			performanceNow = Math.floor(performanceNow / 16);
		}
		return (c === "x" ? random : random & 3 | 8).toString(16);
	});
}
/**
* ç»ä¸æ¹éå¯¼åº
* @method useTitle è®¾ç½®æµè§å¨æ é¢å½éå
* @method setTagsViewNameI18n è®¾ç½® èªå®ä¹ tagsView åç§°ã èªå®ä¹ tagsView åç§°å½éå
* @method lazyImg å¾çæå è½½
* @method globalComponentSize() element plus å¨å±ç»ä»¶å¤§å°
* @method deepClone å¯¹è±¡æ·±åé
* @method isMobile å¤æ­æ¯å¦æ¯ç§»å¨ç«¯
* @method handleEmpty å¤æ­æ°ç»å¯¹è±¡ä¸­ææå±æ§æ¯å¦ä¸ºç©ºï¼ä¸ºç©ºåå é¤å½åè¡å¯¹è±¡
* @method handleOpenLink æå¼å¤é¨é¾æ¥
*/
const other = {
	useTitle: () => {
		useTitle();
	},
	setTagsViewNameI18n(route) {
		return setTagsViewNameI18n(route);
	},
	lazyImg: (el, arr) => {
		lazyImg(el, arr);
	},
	globalComponentSize: () => {
		return globalComponentSize();
	},
	deepClone: (obj) => {
		return deepClone(obj);
	},
	isMobile: () => {
		return isMobile();
	},
	handleEmpty: (list) => {
		return handleEmpty(list);
	},
	handleOpenLink: (val) => {
		handleOpenLink(val);
	},
	encryption: (src, keyWord) => {
		return encryption(src, keyWord);
	},
	decryption: (src, keyWord) => {
		return decryption(src, keyWord);
	},
	base64Encrypt: (data) => {
		return base64Encrypt(data);
	},
	downBlobFile: (url, query, fileName) => {
		return downBlobFile(url, query, fileName);
	},
	toUnderline: (str) => {
		return toUnderline(str);
	},
	openWindow: (url, title, w, h) => {
		return openWindow(url, title, w, h);
	},
	getQueryString: (url, paraName) => {
		return getQueryString(url, paraName);
	},
	adaptationUrl: (url) => {
		return adaptationUrl(url);
	},
	resolveAllEunuchNodeId: (json, idArr, temp = []) => {
		return resolveAllEunuchNodeId(json, idArr, temp);
	},
	getNonDuplicateID: () => {
		return getNonDuplicateID();
	},
	addUnit: (value, unit = "px") => {
		return addUnit(value, unit);
	},
	validateNull: (value) => {
		return validateNull(value);
	},
	getNumberRadixNum: (input) => {
		return getNumberRadixNum(input);
	}
};
export function getNumberRadixNum(input) {
	let strings = input.toString().split(".");
	if (strings.length <= 1) {
		return 0;
	}
	return strings[1].toString().length;
}
export function getQueryString(url, paraName) {
	const arrObj = url.split("?");
	if (arrObj.length > 1) {
		const arrPara = arrObj[1].split("&");
		let arr;
		for (let i = 0; i < arrPara.length; i++) {
			arr = arrPara[i].split("=");
			// eslint-disable-next-line eqeqeq
			if (arr != null && arr[0] == paraName) {
				return arr[1];
			}
		}
		return "";
	} else {
		return "";
	}
}
/**
* åè¡¨ç»æè½¬æ ç»æ
* @param data
* @param id
* @param parentId
* @param children
* @param rootId
* @returns {*}
*/
export function handleTree(data, id, parentId, children, rootId) {
	id = id || "id";
	parentId = parentId || "parentId";
	children = children || "children";
	rootId = rootId || Math.min.apply(Math, data.map((item) => {
		return item[parentId];
	})) || 0;
	//å¯¹æºæ°æ®æ·±åº¦åé
	const cloneData = JSON.parse(JSON.stringify(data));
	//å¾ªç¯ææé¡¹
	const treeData = cloneData.filter((father) => {
		const branchArr = cloneData.filter((child) => {
			//è¿åæ¯ä¸é¡¹çå­çº§æ°ç»
			return father[id] === child[parentId];
		});
		branchArr.length > 0 ? father[children] = branchArr : "";
		//è¿åç¬¬ä¸å±
		return father[parentId] === rootId;
	});
	return treeData !== "" ? treeData : data;
}
/**
* è§£æææå¤ªçèç¹ID
* @returns
*/
const resolveAllEunuchNodeId = (json, idArr, temp = []) => {
	for (const item of json) {
		if (item.children && item.children.length !== 0) {
			resolveAllEunuchNodeId(item.children, idArr, temp);
		} else {
			temp.push(...idArr.filter((id) => id === item.id));
		}
	}
	return temp;
};
/**
*
* @param str é©¼å³°è½¬ä¸åçº¿
* @returns ä¸åçº¿
*/
export function toUnderline(str) {
	return str.replace(/([A-Z])/g, "_$1").toLowerCase();
}
/**
* èªå¨ééä¸åçåç«¯æ¶æ
* 1. ä¾å¦ /act/oa/task ,å¨å¾®æå¡æ¶æä¿æä¸å,å¨åä½æ¶æç¼ç¨ /admin/oa/task
* 2. ç¹æ® /gen/xxx ,å¨å¾®æå¡æ¶æãåä½æ¶æç¼ç¨ é½éä¿æä¸å
*
* @param originUrl åå§è·¯å¾
*/
const adaptationUrl = (originUrl) => {
	// å¾®æå¡æ¶æ ä¸åè·¯å¾è½¬æ¢,ä¸ºç©ºä¸åè·¯å¾è½¬æ¢
	const isMicro = import.meta.env.VITE_IS_MICRO;
	if (validateNull(isMicro) || isMicro === "true") {
		return originUrl;
	}
	// åä½æ¶æ: å»æ /admin åç¼ï¼ç± Vite ä»£ç rewrite ä¸åç«¯ context-path è¡¥å¨
	return `/${originUrl?.split("/").splice(2).join("/")}`;
};
/**
* @description è·åä¸éå¤çid
* @param length { Number } idçé¿åº¦
* @return { String } id
*/
const getNonDuplicateID = (length = 8) => {
	let idStr = Date.now().toString(36);
	idStr += Math.random().toString(36).substring(3, length);
	return idStr;
};
/**
* @description æ·»å åä½
* @param {String | Number} value å¼ 100
* @param {String} unit åä½ px em rem
*/
const addUnit = (value, unit = "px") => {
	return !Object.is(Number(value), NaN) ? `${value}${unit}` : value;
};
// ç»ä¸æ¹éå¯¼åº
export default other;

//# sourceMappingURL=data:application/json;base64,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LE9BQU8sT0FBTyxLQUFLLEVBQUUsQ0FBQztFQUNyRDtDQUNKO0NBQ0EsT0FBTztBQUNYOzs7Ozs7QUFPQSxPQUFPLFNBQVMsWUFBWSxLQUFhO0NBQ3JDLE9BQU8sSUFBSSxRQUFRLFlBQVksS0FBSyxDQUFDLENBQUMsWUFBWTtBQUN0RDs7Ozs7Ozs7QUFTQSxNQUFNLGlCQUFpQixjQUF1Qjs7Q0FFMUMsTUFBTSxVQUFVLE9BQU8sS0FBSyxJQUFJO0NBQ2hDLElBQUksYUFBYSxPQUFPLEtBQUssWUFBWSxRQUFRO0VBQzdDLE9BQU87Q0FDWDs7Q0FHQSxPQUFPLElBQUksV0FBVyxNQUFNLEdBQUcsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsS0FBSyxHQUFHO0FBQ3ZEOzs7Ozs7QUFPQSxNQUFNLHFCQUFxQixTQUFTLE1BQU07Q0FDdEMsSUFBSSxRQUFRLEtBQUssSUFBSSxDQUFDLENBQUMsU0FBUyxFQUFFO0NBQ2xDLFNBQVMsS0FBSyxPQUFPLENBQUMsQ0FBQyxTQUFTLEVBQUUsQ0FBQyxDQUFDLFVBQVUsR0FBRyxNQUFNO0NBQ3ZELE9BQU87QUFDWDs7Ozs7O0FBT0EsTUFBTSxXQUFXLE9BQXdCLE9BQU8sU0FBUztDQUNyRCxPQUFPLENBQUMsT0FBTyxHQUFHLE9BQU8sS0FBSyxHQUFHLEdBQUcsSUFBSSxHQUFHLFFBQVEsU0FBUztBQUNoRTs7QUFHQSxlQUFlIiwibmFtZXMiOltdLCJpZ25vcmVMaXN0IjpbXSwic291cmNlcyI6WyJvdGhlci50cyJdLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQge25leHRUaWNrfSBmcm9tICd2dWUnO1xyXG5pbXBvcnQgcm91dGVyIGZyb20gJy9AL3JvdXRlci9pbmRleCc7XHJcbmltcG9ydCBwaW5pYSBmcm9tICcvQC9zdG9yZXMvaW5kZXgnO1xyXG5pbXBvcnQge3N0b3JlVG9SZWZzfSBmcm9tICdwaW5pYSc7XHJcbmltcG9ydCB7dXNlVGhlbWVDb25maWd9IGZyb20gJy9AL3N0b3Jlcy90aGVtZUNvbmZpZyc7XHJcbmltcG9ydCB7dXNlU2l0ZUNvbmZpZ30gZnJvbSAnL0Avc3RvcmVzL3NpdGVDb25maWcnO1xyXG5pbXBvcnQge2kxOG59IGZyb20gJy9AL2kxOG4vaW5kZXgnO1xyXG5pbXBvcnQge0xvY2FsfSBmcm9tICcvQC91dGlscy9zdG9yYWdlJztcclxuaW1wb3J0IHt2ZXJpZnlVcmx9IGZyb20gJy9AL3V0aWxzL3Rvb2xzVmFsaWRhdGUnO1xyXG5pbXBvcnQgcmVxdWVzdCBmcm9tICcvQC91dGlscy9yZXF1ZXN0JztcclxuaW1wb3J0IHt1c2VNZXNzYWdlfSBmcm9tICcvQC9ob29rcy9tZXNzYWdlJztcclxuaW1wb3J0ICogYXMgQ3J5cHRvSlMgZnJvbSAnY3J5cHRvLWpzJztcclxuaW1wb3J0IHtzbTR9IGZyb20gJ3NtLWNyeXB0bydcclxuaW1wb3J0IHt2YWxpZGF0ZU51bGx9IGZyb20gJy4vdmFsaWRhdGUnO1xyXG5cclxuXHJcbi8qKlxyXG4gKiDorr7nva7mtY/op4jlmajmoIfpopjlm73pmYXljJZcclxuICogQG1ldGhvZCBjb25zdCB0aXRsZSA9IHVzZVRpdGxlKCk7ID09PiB0aXRsZSgpXHJcbiAqL1xyXG5leHBvcnQgZnVuY3Rpb24gdXNlVGl0bGUoKSB7XHJcbiAgICBjb25zdCB7c2l0ZUNvbmZpZ30gPSBzdG9yZVRvUmVmcyh1c2VTaXRlQ29uZmlnKHBpbmlhKSk7XHJcbiAgICBuZXh0VGljaygoKSA9PiB7XHJcbiAgICAgICAgY29uc3QgZ2xvYmFsVGl0bGU6IHN0cmluZyA9IHNpdGVDb25maWcudmFsdWUudGl0bGU7XHJcbiAgICAgICAgY29uc3Qgd2ViVGl0bGUgPSBzZXRUYWdzVmlld05hbWVJMThuKHJvdXRlci5jdXJyZW50Um91dGUudmFsdWUpO1xyXG4gICAgICAgIGRvY3VtZW50LnRpdGxlID0gYCR7d2ViVGl0bGV9IC0gJHtnbG9iYWxUaXRsZX1gIHx8IGdsb2JhbFRpdGxlO1xyXG4gICAgfSk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiDorr7nva4g6Ieq5a6a5LmJIHRhZ3NWaWV3IOWQjeensOOAgSDoh6rlrprkuYkgdGFnc1ZpZXcg5ZCN56ew5Zu96ZmF5YyWXHJcbiAqIEBwYXJhbSBwYXJhbXMg6Lev55SxIHF1ZXJ544CBcGFyYW1zIOS4reeahCB0YWdzVmlld05hbWVcclxuICogQHJldHVybnMg6L+U5Zue5b2T5YmNIHRhZ3NWaWV3TmFtZSDlkI3np7BcclxuICovXHJcbmV4cG9ydCBmdW5jdGlvbiBzZXRUYWdzVmlld05hbWVJMThuKGl0ZW06IGFueSkge1xyXG4gICAgbGV0IHRhZ3NWaWV3TmFtZTogc3RyaW5nID0gJyc7XHJcbiAgICBjb25zdCB7cXVlcnksIHBhcmFtc30gPSBpdGVtO1xyXG4gICAgLy/kv67lpI10YWdzVmlld05hbWXljLnphY3liLDlhbbku5blkKvkuIvliJfljZXor43nmoTot6/nlLFcclxuICAgIGNvbnN0IHBhdHRlcm4gPSAvXlxceyhcIih6aC1jbnxlbnx6aC10dylcIjpcIlteLF0rXCIsPyl7MSwzfX0kLztcclxuICAgIGlmIChxdWVyeT8udGFnc1ZpZXdOYW1lIHx8IHBhcmFtcz8udGFnc1ZpZXdOYW1lKSB7XHJcbiAgICAgICAgaWYgKHBhdHRlcm4udGVzdChxdWVyeT8udGFnc1ZpZXdOYW1lKSB8fCBwYXR0ZXJuLnRlc3QocGFyYW1zPy50YWdzVmlld05hbWUpKSB7XHJcbiAgICAgICAgICAgIC8vIOWbvemZheWMllxyXG4gICAgICAgICAgICBjb25zdCB1cmxUYWdzUGFyYW1zID0gKHF1ZXJ5Py50YWdzVmlld05hbWUgJiYgSlNPTi5wYXJzZShxdWVyeT8udGFnc1ZpZXdOYW1lKSkgfHwgKHBhcmFtcz8udGFnc1ZpZXdOYW1lICYmIEpTT04ucGFyc2UocGFyYW1zPy50YWdzVmlld05hbWUpKTtcclxuICAgICAgICAgICAgdGFnc1ZpZXdOYW1lID0gdXJsVGFnc1BhcmFtc1tpMThuLmdsb2JhbC5sb2NhbGUudmFsdWVdO1xyXG4gICAgICAgIH0gZWxzZSB7XHJcbiAgICAgICAgICAgIC8vIOmdnuWbvemZheWMllxyXG4gICAgICAgICAgICB0YWdzVmlld05hbWUgPSBxdWVyeT8udGFnc1ZpZXdOYW1lIHx8IHBhcmFtcz8udGFnc1ZpZXdOYW1lO1xyXG4gICAgICAgIH1cclxuICAgIH0gZWxzZSB7XHJcbiAgICAgICAgLy8g6Z2e6Ieq5a6a5LmJIHRhZ3NWaWV3IOWQjeensFxyXG4gICAgICAgIHRhZ3NWaWV3TmFtZSA9IGkxOG4uZ2xvYmFsLnQoaXRlbS5tZXRhLnRpdGxlIHx8IGl0ZW0ubmFtZSk7XHJcbiAgICB9XHJcbiAgICByZXR1cm4gdGFnc1ZpZXdOYW1lO1xyXG59XHJcblxyXG4vKipcclxuICog5Zu+54mH5oeS5Yqg6L29XHJcbiAqIEBwYXJhbSBlbCBkb20g55uu5qCH5YWD57SgXHJcbiAqIEBwYXJhbSBhcnIg5YiX6KGo5pWw5o2uXHJcbiAqIEBkZXNjcmlwdGlvbiBkYXRhLXh4eCDlsZ7mgKfnlKjkuo7lrZjlgqjpobXpnaLmiJblupTnlKjnqIvluo/nmoTnp4HmnInoh6rlrprkuYnmlbDmja5cclxuICovXHJcbmV4cG9ydCBjb25zdCBsYXp5SW1nID0gKGVsOiBzdHJpbmcsIGFycjogRW1wdHlBcnJheVR5cGUpID0+IHtcclxuICAgIGNvbnN0IGlvID0gbmV3IEludGVyc2VjdGlvbk9ic2VydmVyKChyZXMpID0+IHtcclxuICAgICAgICByZXMuZm9yRWFjaCgodjogYW55KSA9PiB7XHJcbiAgICAgICAgICAgIGlmICh2LmlzSW50ZXJzZWN0aW5nKSB7XHJcbiAgICAgICAgICAgICAgICBjb25zdCB7aW1nLCBrZXl9ID0gdi50YXJnZXQuZGF0YXNldDtcclxuICAgICAgICAgICAgICAgIHYudGFyZ2V0LnNyYyA9IGltZztcclxuICAgICAgICAgICAgICAgIHYudGFyZ2V0Lm9ubG9hZCA9ICgpID0+IHtcclxuICAgICAgICAgICAgICAgICAgICBpby51bm9ic2VydmUodi50YXJnZXQpO1xyXG4gICAgICAgICAgICAgICAgICAgIGFycltrZXldWydsb2FkaW5nJ10gPSBmYWxzZTtcclxuICAgICAgICAgICAgICAgIH07XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICB9KTtcclxuICAgIH0pO1xyXG4gICAgbmV4dFRpY2soKCkgPT4ge1xyXG4gICAgICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoZWwpLmZvckVhY2goKGltZykgPT4gaW8ub2JzZXJ2ZShpbWcpKTtcclxuICAgIH0pO1xyXG59O1xyXG5cclxuLyoqXHJcbiAqIOWFqOWxgOe7hOS7tuWkp+Wwj1xyXG4gKiBAcmV0dXJucyDov5Tlm54gYHdpbmRvdy5sb2NhbFN0b3JhZ2VgIOS4reivu+WPlueahOe8k+WtmOWAvCBgZ2xvYmFsQ29tcG9uZW50U2l6ZWBcclxuICovXHJcbmV4cG9ydCBjb25zdCBnbG9iYWxDb21wb25lbnRTaXplID0gKCk6IHN0cmluZyA9PiB7XHJcbiAgICBjb25zdCBzdG9yZXMgPSB1c2VUaGVtZUNvbmZpZyhwaW5pYSk7XHJcbiAgICBjb25zdCB7dGhlbWVDb25maWd9ID0gc3RvcmVUb1JlZnMoc3RvcmVzKTtcclxuICAgIHJldHVybiBMb2NhbC5nZXQoJ3RoZW1lQ29uZmlnJyk/Lmdsb2JhbENvbXBvbmVudFNpemUgfHwgdGhlbWVDb25maWcudmFsdWU/Lmdsb2JhbENvbXBvbmVudFNpemU7XHJcbn07XHJcblxyXG4vKipcclxuICog5a+56LGh5rex5YWL6ZqGXHJcbiAqIEBwYXJhbSBvYmog5rqQ5a+56LGhXHJcbiAqIEByZXR1cm5zIOWFi+mahuWQjueahOWvueixoVxyXG4gKi9cclxuZXhwb3J0IGZ1bmN0aW9uIGRlZXBDbG9uZShvYmo6IEVtcHR5T2JqZWN0VHlwZSkge1xyXG4gICAgbGV0IG5ld09iajogRW1wdHlPYmplY3RUeXBlO1xyXG4gICAgdHJ5IHtcclxuICAgICAgICBuZXdPYmogPSBvYmoucHVzaCA/IFtdIDoge307XHJcbiAgICB9IGNhdGNoIChlcnJvcikge1xyXG4gICAgICAgIG5ld09iaiA9IHt9O1xyXG4gICAgfVxyXG4gICAgZm9yIChsZXQgYXR0ciBpbiBvYmopIHtcclxuICAgICAgICBpZiAob2JqW2F0dHJdICYmIHR5cGVvZiBvYmpbYXR0cl0gPT09ICdvYmplY3QnKSB7XHJcbiAgICAgICAgICAgIG5ld09ialthdHRyXSA9IGRlZXBDbG9uZShvYmpbYXR0cl0pO1xyXG4gICAgICAgIH0gZWxzZSB7XHJcbiAgICAgICAgICAgIG5ld09ialthdHRyXSA9IG9ialthdHRyXTtcclxuICAgICAgICB9XHJcbiAgICB9XHJcbiAgICByZXR1cm4gbmV3T2JqO1xyXG59XHJcblxyXG4vKipcclxuICogSlNPTiDlrrnplJnop6PmnpAgKOmdnuazlSBKU09OIC8g56m65Liy6L+U5ZueIG51bGwsIOS4jeaKm+W8guW4uClcclxuICogQHBhcmFtIHN0ciBKU09OIOWtl+espuS4slxyXG4gKiBAcmV0dXJucyDop6PmnpDnu5PmnpwsIOWksei0pei/lOWbniBudWxsXHJcbiAqL1xyXG5leHBvcnQgZnVuY3Rpb24gcGFyc2VKc29uKHN0cjogc3RyaW5nKTogYW55IHtcclxuXHRpZiAoIXN0cikgcmV0dXJuIG51bGw7XHJcblx0dHJ5IHtcclxuXHRcdHJldHVybiBKU09OLnBhcnNlKHN0cik7XHJcblx0fSBjYXRjaCB7XHJcblx0XHRyZXR1cm4gbnVsbDtcclxuXHR9XHJcbn1cclxuXHJcbi8qKlxyXG4gKiDliKTmlq3mmK/lkKbmmK/np7vliqjnq69cclxuICovXHJcbmV4cG9ydCBmdW5jdGlvbiBpc01vYmlsZSgpIHtcclxuICAgIGlmIChcclxuICAgICAgICBuYXZpZ2F0b3IudXNlckFnZW50Lm1hdGNoKFxyXG4gICAgICAgICAgICAvKCdwaG9uZXxwYWR8cG9kfGlQaG9uZXxpUG9kfGlvc3xpUGFkfEFuZHJvaWR8TW9iaWxlfEJsYWNrQmVycnl8SUVNb2JpbGV8TVFRQnJvd3NlcnxKVUN8RmVubmVjfHdPU0Jyb3dzZXJ8QnJvd3Nlck5HfFdlYk9TfFN5bWJpYW58V2luZG93cyBQaG9uZScpL2lcclxuICAgICAgICApXHJcbiAgICApIHtcclxuICAgICAgICByZXR1cm4gdHJ1ZTtcclxuICAgIH0gZWxzZSB7XHJcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xyXG4gICAgfVxyXG59XHJcblxyXG4vKipcclxuICog5Yik5pat5pWw57uE5a+56LGh5Lit5omA5pyJ5bGe5oCn5piv5ZCm5Li656m677yM5Li656m65YiZ5Yig6Zmk5b2T5YmN6KGM5a+56LGhXHJcbiAqIEBkZXNjcmlwdGlvbiBA5oSf6LCi5aSn6buEXHJcbiAqIEBwYXJhbSBsaXN0IOaVsOe7hOWvueixoVxyXG4gKiBAcmV0dXJucyDliKDpmaTnqbrlgLzlkI7nmoTmlbDnu4Tlr7nosaFcclxuICovXHJcbmV4cG9ydCBmdW5jdGlvbiBoYW5kbGVFbXB0eShsaXN0OiBFbXB0eUFycmF5VHlwZSkge1xyXG4gICAgY29uc3QgYXJyID0gW10gYXMgYW55W107XHJcbiAgICBmb3IgKGNvbnN0IGkgaW4gbGlzdCkge1xyXG4gICAgICAgIGNvbnN0IGQgPSBbXSBhcyBhbnlbXTtcclxuICAgICAgICBmb3IgKGNvbnN0IGogaW4gbGlzdFtpXSkge1xyXG4gICAgICAgICAgICBkLnB1c2gobGlzdFtpXVtqXSk7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIGNvbnN0IGxlbmcgPSBkLmZpbHRlcigoaXRlbSkgPT4gaXRlbSA9PT0gJycpLmxlbmd0aDtcclxuICAgICAgICBpZiAobGVuZyAhPT0gZC5sZW5ndGgpIHtcclxuICAgICAgICAgICAgYXJyLnB1c2gobGlzdFtpXSk7XHJcbiAgICAgICAgfVxyXG4gICAgfVxyXG4gICAgcmV0dXJuIGFycjtcclxufVxyXG5cclxuLyoqXHJcbiAqIOaJk+W8gOWklumDqOmTvuaOpVxyXG4gKiBAcGFyYW0gdmFsIOW9k+WJjeeCueWHu+mhueiPnOWNlVxyXG4gKi9cclxuZXhwb3J0IGZ1bmN0aW9uIGhhbmRsZU9wZW5MaW5rKHZhbDogUm91dGVJdGVtKSB7XHJcbiAgICByb3V0ZXIucHVzaCh2YWwucGF0aCk7XHJcbiAgICBpZiAodmVyaWZ5VXJsKDxzdHJpbmc+dmFsLm1ldGE/LmlzTGluaykpIHdpbmRvdy5vcGVuKHZhbC5tZXRhPy5pc0xpbmspO1xyXG4gICAgZWxzZSB3aW5kb3cub3BlbihgJHt2YWwubWV0YT8uaXNMaW5rfWApO1xyXG59XHJcblxyXG4vKipcclxuICog5omT5byA5bCP56qX5Y+jXHJcbiAqL1xyXG5leHBvcnQgY29uc3Qgb3BlbldpbmRvdyA9ICh1cmw6IHN0cmluZywgdGl0bGU6IHN0cmluZywgdzogbnVtYmVyLCBoOiBudW1iZXIpID0+IHtcclxuICAgIC8vIEB0cy1pZ25vcmVcclxuICAgIGNvbnN0IGR1YWxTY3JlZW5MZWZ0ID0gd2luZG93LnNjcmVlbkxlZnQgIT09IHVuZGVmaW5lZCA/IHdpbmRvdy5zY3JlZW5MZWZ0IDogc2NyZWVuLmxlZnQ7XHJcbiAgICAvLyBAdHMtaWdub3JlXHJcbiAgICBjb25zdCBkdWFsU2NyZWVuVG9wID0gd2luZG93LnNjcmVlblRvcCAhPT0gdW5kZWZpbmVkID8gd2luZG93LnNjcmVlblRvcCA6IHNjcmVlbi50b3A7XHJcblxyXG4gICAgY29uc3Qgd2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aCA/IHdpbmRvdy5pbm5lcldpZHRoIDogZG9jdW1lbnQuZG9jdW1lbnRFbGVtZW50LmNsaWVudFdpZHRoID8gZG9jdW1lbnQuZG9jdW1lbnRFbGVtZW50LmNsaWVudFdpZHRoIDogc2NyZWVuLndpZHRoO1xyXG4gICAgY29uc3QgaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0XHJcbiAgICAgICAgPyB3aW5kb3cuaW5uZXJIZWlnaHRcclxuICAgICAgICA6IGRvY3VtZW50LmRvY3VtZW50RWxlbWVudC5jbGllbnRIZWlnaHRcclxuICAgICAgICAgICAgPyBkb2N1bWVudC5kb2N1bWVudEVsZW1lbnQuY2xpZW50SGVpZ2h0XHJcbiAgICAgICAgICAgIDogc2NyZWVuLmhlaWdodDtcclxuXHJcbiAgICBjb25zdCBsZWZ0ID0gd2lkdGggLyAyIC0gdyAvIDIgKyBkdWFsU2NyZWVuTGVmdDtcclxuICAgIGNvbnN0IHRvcCA9IGhlaWdodCAvIDIgLSBoIC8gMiArIGR1YWxTY3JlZW5Ub3A7XHJcbiAgICByZXR1cm4gd2luZG93Lm9wZW4oXHJcbiAgICAgICAgdXJsLFxyXG4gICAgICAgIHRpdGxlLFxyXG4gICAgICAgICd0b29sYmFyPW5vLCBsb2NhdGlvbj1ubywgZGlyZWN0b3JpZXM9bm8sIHN0YXR1cz1ubywgbWVudWJhcj1ubywgc2Nyb2xsYmFycz1ubywgcmVzaXphYmxlPXllcywgY29weWhpc3Rvcnk9bm8sIHdpZHRoPScgK1xyXG4gICAgICAgIHcgK1xyXG4gICAgICAgICcsIGhlaWdodD0nICtcclxuICAgICAgICBoICtcclxuICAgICAgICAnLCB0b3A9JyArXHJcbiAgICAgICAgdG9wICtcclxuICAgICAgICAnLCBsZWZ0PScgK1xyXG4gICAgICAgIGxlZnRcclxuICAgICk7XHJcbn07XHJcblxyXG4vKipcclxuICrliqDlr4blpITnkIZcclxuICovXHJcbmV4cG9ydCBmdW5jdGlvbiBlbmNyeXB0aW9uKHNyYzogc3RyaW5nLCBrZXlXb3JkOiBzdHJpbmcpIHtcclxuICAgIGNvbnN0IGtleSA9IENyeXB0b0pTLmVuYy5VdGY4LnBhcnNlKGtleVdvcmQpO1xyXG4gICAgLy8g5Yqg5a+GXHJcbiAgICB2YXIgZW5jcnlwdGVkID0gQ3J5cHRvSlMuQUVTLmVuY3J5cHQoc3JjLCBrZXksIHtcclxuICAgICAgICBpdjoga2V5LFxyXG4gICAgICAgIG1vZGU6IENyeXB0b0pTLm1vZGUuQ0ZCLFxyXG4gICAgICAgIHBhZGRpbmc6IENyeXB0b0pTLnBhZC5Ob1BhZGRpbmcsXHJcbiAgICB9KTtcclxuICAgIHJldHVybiBlbmNyeXB0ZWQudG9TdHJpbmcoKTtcclxufVxyXG5cclxuLyoqXHJcbiAqICDop6Plr4ZcclxuICogQHBhcmFtIHsqfSBwYXJhbXMg5Y+C5pWw5YiX6KGoXHJcbiAqIEByZXR1cm5zIOaYjuaWh1xyXG4gKi9cclxuZXhwb3J0IGZ1bmN0aW9uIGRlY3J5cHRpb24oc3JjOiBzdHJpbmcsIGtleVdvcmQ6IHN0cmluZykge1xyXG4gICAgY29uc3Qga2V5ID0gQ3J5cHRvSlMuZW5jLlV0ZjgucGFyc2Uoa2V5V29yZCk7XHJcbiAgICAvLyDop6Plr4bpgLvovpFcclxuICAgIHZhciBkZWNyeXB0ZCA9IENyeXB0b0pTLkFFUy5kZWNyeXB0KHNyYywga2V5LCB7XHJcbiAgICAgICAgaXY6IGtleSxcclxuICAgICAgICBtb2RlOiBDcnlwdG9KUy5tb2RlLkNGQixcclxuICAgICAgICBwYWRkaW5nOiBDcnlwdG9KUy5wYWQuTm9QYWRkaW5nLFxyXG4gICAgfSk7XHJcblxyXG4gICAgcmV0dXJuIGRlY3J5cHRkLnRvU3RyaW5nKENyeXB0b0pTLmVuYy5VdGY4KTtcclxufVxyXG5cclxuLyoqXHJcbiAqIFNNNOWKoOWvhuWkhOeQhlxyXG4gKi9cclxuZXhwb3J0IGZ1bmN0aW9uIHNtNEVuY3J5cHRpb24oc3JjOiBzdHJpbmcsIGtleVdvcmQ6IHN0cmluZykge1xyXG4gICAgcmV0dXJuIHNtNC5lbmNyeXB0KHNyYywga2V5V29yZCk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBTTTTop6Plr4blpITnkIZcclxuICogQHBhcmFtIHsqfSBwYXJhbXMg5Y+C5pWw5YiX6KGoXHJcbiAqIEByZXR1cm5zIOaYjuaWh1xyXG4gKi9cclxuZXhwb3J0IGZ1bmN0aW9uIHNtNERlY3J5cHRpb24oc3JjOiBzdHJpbmcsIGtleVdvcmQ6IHN0cmluZykge1xyXG4gICAgcmV0dXJuIHNtNC5kZWNyeXB0KHNyYywga2V5V29yZCk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBCYXNlNjQg5Yqg5a+GXHJcbiAqIEBwYXJhbSB7Kn0gc3JjICDmmI7mlodcclxuICogQHJldHVybnMg5a+G5paHXHJcbiAqL1xyXG5leHBvcnQgZnVuY3Rpb24gYmFzZTY0RW5jcnlwdChzcmM6IHN0cmluZykge1xyXG4gICAgY29uc3QgZW5jb2RlZFdvcmQgPSBDcnlwdG9KUy5lbmMuVXRmOC5wYXJzZShzcmMpO1xyXG4gICAgcmV0dXJuIENyeXB0b0pTLmVuYy5CYXNlNjQuc3RyaW5naWZ5KGVuY29kZWRXb3JkKTtcclxufVxyXG5cclxuLyoqXHJcbiAqXHJcbiAqIEBwYXJhbSB1cmwg55uu5qCH5LiL6L295o6l5Y+jXHJcbiAqIEBwYXJhbSBxdWVyeSDmn6Xor6Llj4LmlbBcclxuICogQHBhcmFtIGZpbGVOYW1lIOaWh+S7tuWQjeensFxyXG4gKiBAcmV0dXJucyB7Kn1cclxuICovXHJcbmV4cG9ydCBmdW5jdGlvbiBkb3duQmxvYkZpbGUodXJsOiBhbnksIHF1ZXJ5OiBhbnksIGZpbGVOYW1lOiBzdHJpbmcpIHtcclxuICAgIHJldHVybiByZXF1ZXN0KHtcclxuICAgICAgICB1cmw6IHVybCxcclxuICAgICAgICBtZXRob2Q6ICdnZXQnLFxyXG4gICAgICAgIHJlc3BvbnNlVHlwZTogJ2Jsb2InLFxyXG4gICAgICAgIHBhcmFtczogcXVlcnksXHJcbiAgICB9KS50aGVuKChyZXNwb25zZSkgPT4ge1xyXG4gICAgICAgIGhhbmRsZUJsb2JGaWxlKHJlc3BvbnNlLCBmaWxlTmFtZSk7XHJcbiAgICB9KTtcclxufVxyXG5cclxuLyoqXHJcbiAqIGJsb2Ig5paH5Lu25YiY5aSE55CGXHJcbiAqIEBwYXJhbSByZXNwb25zZSDlk43lupTnu5PmnpxcclxuICogQHJldHVybnNcclxuICovXHJcbmV4cG9ydCBmdW5jdGlvbiBoYW5kbGVCbG9iRmlsZShyZXNwb25zZTogYW55LCBmaWxlTmFtZTogc3RyaW5nKSB7XHJcbiAgICAvLyDlpITnkIbov5Tlm57nmoTmlofku7bmtYFcclxuICAgIGNvbnN0IGJsb2IgPSByZXNwb25zZTtcclxuICAgIGlmIChibG9iICYmIGJsb2Iuc2l6ZSA9PT0gMCkge1xyXG4gICAgICAgIHVzZU1lc3NhZ2UoKS5lcnJvcign5YaF5a655Li656m677yM5peg5rOV5LiL6L29Jyk7XHJcbiAgICAgICAgcmV0dXJuO1xyXG4gICAgfVxyXG4gICAgY29uc3QgbGluayA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2EnKTtcclxuXHJcbiAgICAvLyDlhbzlrrnkuIDkuIsg5YWl5Y+C5LiN5pivIEZpbGUgQmxvYiDnsbvlnovmg4XlhrVcclxuICAgIHZhciBiaW5hcnlEYXRhID0gW10gYXMgYW55O1xyXG4gICAgYmluYXJ5RGF0YS5wdXNoKHJlc3BvbnNlKTtcclxuICAgIGxpbmsuaHJlZiA9IHdpbmRvdy5VUkwuY3JlYXRlT2JqZWN0VVJMKG5ldyBCbG9iKGJpbmFyeURhdGEpKTtcclxuICAgIGxpbmsuZG93bmxvYWQgPSBmaWxlTmFtZTtcclxuICAgIGRvY3VtZW50LmJvZHkuYXBwZW5kQ2hpbGQobGluayk7XHJcbiAgICBsaW5rLmNsaWNrKCk7XHJcbiAgICB3aW5kb3cuc2V0VGltZW91dChmdW5jdGlvbiAoKSB7XHJcbiAgICAgICAgLy8gQHRzLWlnbm9yZVxyXG4gICAgICAgIFVSTC5yZXZva2VPYmplY3RVUkwoYmxvYik7XHJcbiAgICAgICAgZG9jdW1lbnQuYm9keS5yZW1vdmVDaGlsZChsaW5rKTtcclxuICAgIH0sIDApO1xyXG59XHJcblxyXG4vKipcclxuICog6Lev55Sx6Lev5b6E5Yy56YWN77yI5pSv5oyBIDpwYXJhbSDlj4LmlbDmrrXvvIlcclxuICogQHBhcmFtIHBhdHRlcm4g6Lev55Sx5qih5byP77yM5aaCIC9saWZlY3ljbGUvcHJvamVjdENvbmZpZy86ZW50aXR5VHlwZUlkXHJcbiAqIEBwYXJhbSBwYXRoIOWunumZhei3r+W+hO+8jOWmgiAvbGlmZWN5Y2xlL3Byb2plY3RDb25maWcvMTIzXHJcbiAqIEByZXR1cm5zIOaYr+WQpuWMuemFje+8iOauteaVsOS4gOiHtOS4lOmdnuWPguaVsOautemAkOauteebuOetie+8iVxyXG4gKi9cclxuZXhwb3J0IGZ1bmN0aW9uIGlzUm91dGVQYXRoTWF0Y2gocGF0dGVybjogc3RyaW5nLCBwYXRoOiBzdHJpbmcpOiBib29sZWFuIHtcclxuICAgIGlmICghcGF0dGVybiB8fCAhcGF0aCkgcmV0dXJuIGZhbHNlO1xyXG4gICAgaWYgKHBhdHRlcm4gPT09IHBhdGgpIHJldHVybiB0cnVlO1xyXG4gICAgY29uc3QgcGF0dGVyblNlZ3MgPSBwYXR0ZXJuLnNwbGl0KCcvJyk7XHJcbiAgICBjb25zdCBwYXRoU2VncyA9IHBhdGguc3BsaXQoJy8nKTtcclxuICAgIGlmIChwYXR0ZXJuU2Vncy5sZW5ndGggIT09IHBhdGhTZWdzLmxlbmd0aCkgcmV0dXJuIGZhbHNlO1xyXG4gICAgcmV0dXJuIHBhdHRlcm5TZWdzLmV2ZXJ5KChzZWcsIGkpID0+IHNlZy5zdGFydHNXaXRoKCc6JykgfHwgc2VnID09PSBwYXRoU2Vnc1tpXSk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBAZGVzY3JpcHRpb24g55Sf5oiQ5ZSv5LiAIHV1aWRcclxuICogQHJldHVybiBzdHJpbmdcclxuICovXHJcbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZVVVSUQoKSB7XHJcbiAgICBpZiAodHlwZW9mIGNyeXB0byA9PT0gJ29iamVjdCcpIHtcclxuICAgICAgICBpZiAodHlwZW9mIGNyeXB0by5yYW5kb21VVUlEID09PSAnZnVuY3Rpb24nKSB7XHJcbiAgICAgICAgICAgIHJldHVybiBjcnlwdG8ucmFuZG9tVVVJRCgpO1xyXG4gICAgICAgIH1cclxuICAgICAgICBpZiAodHlwZW9mIGNyeXB0by5nZXRSYW5kb21WYWx1ZXMgPT09ICdmdW5jdGlvbicgJiYgdHlwZW9mIFVpbnQ4QXJyYXkgPT09ICdmdW5jdGlvbicpIHtcclxuICAgICAgICAgICAgY29uc3QgY2FsbGJhY2sgPSAoYzogYW55KSA9PiB7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBudW0gPSBOdW1iZXIoYyk7XHJcbiAgICAgICAgICAgICAgICByZXR1cm4gKG51bSBeIChjcnlwdG8uZ2V0UmFuZG9tVmFsdWVzKG5ldyBVaW50OEFycmF5KDEpKVswXSAmICgxNSA+PiAobnVtIC8gNCkpKSkudG9TdHJpbmcoMTYpO1xyXG4gICAgICAgICAgICB9O1xyXG4gICAgICAgICAgICByZXR1cm4gJzEwMDAwMDAwLTEwMDAtNDAwMC04MDAwLTEwMDAwMDAwMDAwMCcucmVwbGFjZSgvWzAxOF0vZywgY2FsbGJhY2spO1xyXG4gICAgICAgIH1cclxuICAgIH1cclxuICAgIGxldCB0aW1lc3RhbXAgPSBuZXcgRGF0ZSgpLmdldFRpbWUoKTtcclxuICAgIGxldCBwZXJmb3JtYW5jZU5vdyA9ICh0eXBlb2YgcGVyZm9ybWFuY2UgIT09ICd1bmRlZmluZWQnICYmIHBlcmZvcm1hbmNlLm5vdyAmJiBwZXJmb3JtYW5jZS5ub3coKSAqIDEwMDApIHx8IDA7XHJcbiAgICByZXR1cm4gJ3h4eHh4eHh4LXh4eHgtNHh4eC15eHh4LXh4eHh4eHh4eHh4eCcucmVwbGFjZSgvW3h5XS9nLCAoYykgPT4ge1xyXG4gICAgICAgIGxldCByYW5kb20gPSBNYXRoLnJhbmRvbSgpICogMTY7XHJcbiAgICAgICAgaWYgKHRpbWVzdGFtcCA+IDApIHtcclxuICAgICAgICAgICAgcmFuZG9tID0gKHRpbWVzdGFtcCArIHJhbmRvbSkgJSAxNiB8IDA7XHJcbiAgICAgICAgICAgIHRpbWVzdGFtcCA9IE1hdGguZmxvb3IodGltZXN0YW1wIC8gMTYpO1xyXG4gICAgICAgIH0gZWxzZSB7XHJcbiAgICAgICAgICAgIHJhbmRvbSA9IChwZXJmb3JtYW5jZU5vdyArIHJhbmRvbSkgJSAxNiB8IDA7XHJcbiAgICAgICAgICAgIHBlcmZvcm1hbmNlTm93ID0gTWF0aC5mbG9vcihwZXJmb3JtYW5jZU5vdyAvIDE2KTtcclxuICAgICAgICB9XHJcbiAgICAgICAgcmV0dXJuIChjID09PSAneCcgPyByYW5kb20gOiAocmFuZG9tICYgMHgzKSB8IDB4OCkudG9TdHJpbmcoMTYpO1xyXG4gICAgfSk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiDnu5/kuIDmibnph4/lr7zlh7pcclxuICogQG1ldGhvZCB1c2VUaXRsZSDorr7nva7mtY/op4jlmajmoIfpopjlm73pmYXljJZcclxuICogQG1ldGhvZCBzZXRUYWdzVmlld05hbWVJMThuIOiuvue9riDoh6rlrprkuYkgdGFnc1ZpZXcg5ZCN56ew44CBIOiHquWumuS5iSB0YWdzVmlldyDlkI3np7Dlm73pmYXljJZcclxuICogQG1ldGhvZCBsYXp5SW1nIOWbvueJh+aHkuWKoOi9vVxyXG4gKiBAbWV0aG9kIGdsb2JhbENvbXBvbmVudFNpemUoKSBlbGVtZW50IHBsdXMg5YWo5bGA57uE5Lu25aSn5bCPXHJcbiAqIEBtZXRob2QgZGVlcENsb25lIOWvueixoea3seWFi+mahlxyXG4gKiBAbWV0aG9kIGlzTW9iaWxlIOWIpOaWreaYr+WQpuaYr+enu+WKqOerr1xyXG4gKiBAbWV0aG9kIGhhbmRsZUVtcHR5IOWIpOaWreaVsOe7hOWvueixoeS4reaJgOacieWxnuaAp+aYr+WQpuS4uuepuu+8jOS4uuepuuWImeWIoOmZpOW9k+WJjeihjOWvueixoVxyXG4gKiBAbWV0aG9kIGhhbmRsZU9wZW5MaW5rIOaJk+W8gOWklumDqOmTvuaOpVxyXG4gKi9cclxuY29uc3Qgb3RoZXIgPSB7XHJcbiAgICB1c2VUaXRsZTogKCkgPT4ge1xyXG4gICAgICAgIHVzZVRpdGxlKCk7XHJcbiAgICB9LFxyXG4gICAgc2V0VGFnc1ZpZXdOYW1lSTE4bihyb3V0ZTogUm91dGVUb0Zyb20pIHtcclxuICAgICAgICByZXR1cm4gc2V0VGFnc1ZpZXdOYW1lSTE4bihyb3V0ZSk7XHJcbiAgICB9LFxyXG4gICAgbGF6eUltZzogKGVsOiBzdHJpbmcsIGFycjogRW1wdHlBcnJheVR5cGUpID0+IHtcclxuICAgICAgICBsYXp5SW1nKGVsLCBhcnIpO1xyXG4gICAgfSxcclxuICAgIGdsb2JhbENvbXBvbmVudFNpemU6ICgpID0+IHtcclxuICAgICAgICByZXR1cm4gZ2xvYmFsQ29tcG9uZW50U2l6ZSgpO1xyXG4gICAgfSxcclxuICAgIGRlZXBDbG9uZTogKG9iajogRW1wdHlPYmplY3RUeXBlKSA9PiB7XHJcbiAgICAgICAgcmV0dXJuIGRlZXBDbG9uZShvYmopO1xyXG4gICAgfSxcclxuICAgIGlzTW9iaWxlOiAoKSA9PiB7XHJcbiAgICAgICAgcmV0dXJuIGlzTW9iaWxlKCk7XHJcbiAgICB9LFxyXG4gICAgaGFuZGxlRW1wdHk6IChsaXN0OiBFbXB0eUFycmF5VHlwZSkgPT4ge1xyXG4gICAgICAgIHJldHVybiBoYW5kbGVFbXB0eShsaXN0KTtcclxuICAgIH0sXHJcbiAgICBoYW5kbGVPcGVuTGluazogKHZhbDogUm91dGVJdGVtKSA9PiB7XHJcbiAgICAgICAgaGFuZGxlT3BlbkxpbmsodmFsKTtcclxuICAgIH0sXHJcbiAgICBlbmNyeXB0aW9uOiAoc3JjOiBzdHJpbmcsIGtleVdvcmQ6IHN0cmluZykgPT4ge1xyXG4gICAgICAgIHJldHVybiBlbmNyeXB0aW9uKHNyYywga2V5V29yZCk7XHJcbiAgICB9LFxyXG4gICAgZGVjcnlwdGlvbjogKHNyYzogc3RyaW5nLCBrZXlXb3JkOiBzdHJpbmcpID0+IHtcclxuICAgICAgICByZXR1cm4gZGVjcnlwdGlvbihzcmMsIGtleVdvcmQpO1xyXG4gICAgfSxcclxuICAgIGJhc2U2NEVuY3J5cHQ6IChkYXRhOiBhbnkpID0+IHtcclxuICAgICAgICByZXR1cm4gYmFzZTY0RW5jcnlwdChkYXRhKTtcclxuICAgIH0sXHJcbiAgICBkb3duQmxvYkZpbGU6ICh1cmw6IGFueSwgcXVlcnk6IGFueSwgZmlsZU5hbWU6IHN0cmluZykgPT4ge1xyXG4gICAgICAgIHJldHVybiBkb3duQmxvYkZpbGUodXJsLCBxdWVyeSwgZmlsZU5hbWUpO1xyXG4gICAgfSxcclxuICAgIHRvVW5kZXJsaW5lOiAoc3RyOiBzdHJpbmcpID0+IHtcclxuICAgICAgICByZXR1cm4gdG9VbmRlcmxpbmUoc3RyKTtcclxuICAgIH0sXHJcbiAgICBvcGVuV2luZG93OiAodXJsOiBzdHJpbmcsIHRpdGxlOiBzdHJpbmcsIHc6IG51bWJlciwgaDogbnVtYmVyKSA9PiB7XHJcbiAgICAgICAgcmV0dXJuIG9wZW5XaW5kb3codXJsLCB0aXRsZSwgdywgaCk7XHJcbiAgICB9LFxyXG4gICAgZ2V0UXVlcnlTdHJpbmc6ICh1cmw6IHN0cmluZywgcGFyYU5hbWU6IHN0cmluZykgPT4ge1xyXG4gICAgICAgIHJldHVybiBnZXRRdWVyeVN0cmluZyh1cmwsIHBhcmFOYW1lKTtcclxuICAgIH0sXHJcbiAgICBhZGFwdGF0aW9uVXJsOiAodXJsPzogc3RyaW5nKSA9PiB7XHJcbiAgICAgICAgcmV0dXJuIGFkYXB0YXRpb25VcmwodXJsKTtcclxuICAgIH0sXHJcbiAgICByZXNvbHZlQWxsRXVudWNoTm9kZUlkOiAoanNvbjogYW55W10sIGlkQXJyOiBhbnlbXSwgdGVtcDogYW55W10gPSBbXSkgPT4ge1xyXG4gICAgICAgIHJldHVybiByZXNvbHZlQWxsRXVudWNoTm9kZUlkKGpzb24sIGlkQXJyLCB0ZW1wKTtcclxuICAgIH0sXHJcbiAgICBnZXROb25EdXBsaWNhdGVJRDogKCkgPT4ge1xyXG4gICAgICAgIHJldHVybiBnZXROb25EdXBsaWNhdGVJRCgpO1xyXG4gICAgfSxcclxuXHJcbiAgICBhZGRVbml0OiAodmFsdWU6IHN0cmluZyB8IG51bWJlciwgdW5pdCA9ICdweCcpID0+IHtcclxuICAgICAgICByZXR1cm4gYWRkVW5pdCh2YWx1ZSwgdW5pdCk7XHJcbiAgICB9LFxyXG4gICAgdmFsaWRhdGVOdWxsOiAodmFsdWU6IGFueSkgPT4ge1xyXG4gICAgICAgIHJldHVybiB2YWxpZGF0ZU51bGwodmFsdWUpO1xyXG4gICAgfSxcclxuICAgIGdldE51bWJlclJhZGl4TnVtOiAoaW5wdXQ6IE51bWJlcikgPT4ge1xyXG4gICAgICAgIHJldHVybiBnZXROdW1iZXJSYWRpeE51bShpbnB1dCk7XHJcbiAgICB9XHJcbn07XHJcblxyXG5leHBvcnQgZnVuY3Rpb24gZ2V0TnVtYmVyUmFkaXhOdW0oaW5wdXQ6IE51bWJlcikge1xyXG4gICAgbGV0IHN0cmluZ3MgPSBpbnB1dC50b1N0cmluZygpLnNwbGl0KFwiLlwiKTtcclxuICAgIGlmIChzdHJpbmdzLmxlbmd0aCA8PSAxKSB7XHJcbiAgICAgICAgcmV0dXJuIDA7XHJcbiAgICB9XHJcbiAgICByZXR1cm4gc3RyaW5nc1sxXS50b1N0cmluZygpLmxlbmd0aDtcclxufVxyXG5cclxuZXhwb3J0IGZ1bmN0aW9uIGdldFF1ZXJ5U3RyaW5nKHVybDogc3RyaW5nLCBwYXJhTmFtZTogc3RyaW5nKSB7XHJcbiAgICBjb25zdCBhcnJPYmogPSB1cmwuc3BsaXQoJz8nKTtcclxuICAgIGlmIChhcnJPYmoubGVuZ3RoID4gMSkge1xyXG4gICAgICAgIGNvbnN0IGFyclBhcmEgPSBhcnJPYmpbMV0uc3BsaXQoJyYnKTtcclxuICAgICAgICBsZXQgYXJyO1xyXG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYXJyUGFyYS5sZW5ndGg7IGkrKykge1xyXG4gICAgICAgICAgICBhcnIgPSBhcnJQYXJhW2ldLnNwbGl0KCc9Jyk7XHJcbiAgICAgICAgICAgIC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBlcWVxZXFcclxuICAgICAgICAgICAgaWYgKGFyciAhPSBudWxsICYmIGFyclswXSA9PSBwYXJhTmFtZSkge1xyXG4gICAgICAgICAgICAgICAgcmV0dXJuIGFyclsxXTtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH1cclxuICAgICAgICByZXR1cm4gJyc7XHJcbiAgICB9IGVsc2Uge1xyXG4gICAgICAgIHJldHVybiAnJztcclxuICAgIH1cclxufVxyXG5cclxuLyoqXHJcbiAqIOWIl+ihqOe7k+aehOi9rOagkee7k+aehFxyXG4gKiBAcGFyYW0gZGF0YVxyXG4gKiBAcGFyYW0gaWRcclxuICogQHBhcmFtIHBhcmVudElkXHJcbiAqIEBwYXJhbSBjaGlsZHJlblxyXG4gKiBAcGFyYW0gcm9vdElkXHJcbiAqIEByZXR1cm5zIHsqfVxyXG4gKi9cclxuZXhwb3J0IGZ1bmN0aW9uIGhhbmRsZVRyZWUoZGF0YTogYW55LCBpZDogYW55LCBwYXJlbnRJZDogYW55LCBjaGlsZHJlbjogYW55LCByb290SWQ6IGFueSkge1xyXG4gICAgaWQgPSBpZCB8fCAnaWQnO1xyXG4gICAgcGFyZW50SWQgPSBwYXJlbnRJZCB8fCAncGFyZW50SWQnO1xyXG4gICAgY2hpbGRyZW4gPSBjaGlsZHJlbiB8fCAnY2hpbGRyZW4nO1xyXG4gICAgcm9vdElkID1cclxuICAgICAgICByb290SWQgfHxcclxuICAgICAgICBNYXRoLm1pbi5hcHBseShcclxuICAgICAgICAgICAgTWF0aCxcclxuICAgICAgICAgICAgZGF0YS5tYXAoKGl0ZW06IGFueSkgPT4ge1xyXG4gICAgICAgICAgICAgICAgcmV0dXJuIGl0ZW1bcGFyZW50SWRdO1xyXG4gICAgICAgICAgICB9KVxyXG4gICAgICAgICkgfHxcclxuICAgICAgICAwO1xyXG4gICAgLy/lr7nmupDmlbDmja7mt7HluqblhYvpmoZcclxuICAgIGNvbnN0IGNsb25lRGF0YSA9IEpTT04ucGFyc2UoSlNPTi5zdHJpbmdpZnkoZGF0YSkpO1xyXG4gICAgLy/lvqrnjq/miYDmnInpoblcclxuICAgIGNvbnN0IHRyZWVEYXRhID0gY2xvbmVEYXRhLmZpbHRlcigoZmF0aGVyOiBhbnkpID0+IHtcclxuICAgICAgICBjb25zdCBicmFuY2hBcnIgPSBjbG9uZURhdGEuZmlsdGVyKChjaGlsZDogYW55KSA9PiB7XHJcbiAgICAgICAgICAgIC8v6L+U5Zue5q+P5LiA6aG555qE5a2Q57qn5pWw57uEXHJcbiAgICAgICAgICAgIHJldHVybiBmYXRoZXJbaWRdID09PSBjaGlsZFtwYXJlbnRJZF07XHJcbiAgICAgICAgfSk7XHJcbiAgICAgICAgYnJhbmNoQXJyLmxlbmd0aCA+IDAgPyAoZmF0aGVyW2NoaWxkcmVuXSA9IGJyYW5jaEFycikgOiAnJztcclxuICAgICAgICAvL+i/lOWbnuesrOS4gOWxglxyXG4gICAgICAgIHJldHVybiBmYXRoZXJbcGFyZW50SWRdID09PSByb290SWQ7XHJcbiAgICB9KTtcclxuICAgIHJldHVybiB0cmVlRGF0YSAhPT0gJycgPyB0cmVlRGF0YSA6IGRhdGE7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiDop6PmnpDmiYDmnInlpKrnm5HoioLngrlJRFxyXG4gKiBAcmV0dXJuc1xyXG4gKi9cclxuY29uc3QgcmVzb2x2ZUFsbEV1bnVjaE5vZGVJZCA9IChqc29uOiBhbnlbXSwgaWRBcnI6IGFueVtdLCB0ZW1wOiBhbnlbXSA9IFtdKSA9PiB7XHJcbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2YganNvbikge1xyXG4gICAgICAgIGlmIChpdGVtLmNoaWxkcmVuICYmIGl0ZW0uY2hpbGRyZW4ubGVuZ3RoICE9PSAwKSB7XHJcbiAgICAgICAgICAgIHJlc29sdmVBbGxFdW51Y2hOb2RlSWQoaXRlbS5jaGlsZHJlbiwgaWRBcnIsIHRlbXApO1xyXG4gICAgICAgIH0gZWxzZSB7XHJcbiAgICAgICAgICAgIHRlbXAucHVzaCguLi5pZEFyci5maWx0ZXIoKGlkKSA9PiBpZCA9PT0gaXRlbS5pZCkpO1xyXG4gICAgICAgIH1cclxuICAgIH1cclxuICAgIHJldHVybiB0ZW1wO1xyXG59O1xyXG5cclxuLyoqXHJcbiAqXHJcbiAqIEBwYXJhbSBzdHIg6am85bOw6L2s5LiL5YiS57q/XHJcbiAqIEByZXR1cm5zIOS4i+WIkue6v1xyXG4gKi9cclxuZXhwb3J0IGZ1bmN0aW9uIHRvVW5kZXJsaW5lKHN0cjogc3RyaW5nKSB7XHJcbiAgICByZXR1cm4gc3RyLnJlcGxhY2UoLyhbQS1aXSkvZywgJ18kMScpLnRvTG93ZXJDYXNlKCk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiDoh6rliqjpgILphY3kuI3lkIznmoTlkI7nq6/mnrbmnoRcclxuICogMS4g5L6L5aaCIC9hY3Qvb2EvdGFzayAs5Zyo5b6u5pyN5Yqh5p625p6E5L+d5oyB5LiN5Y+YLOWcqOWNleS9k+aetuaehOe8lueoiyAvYWRtaW4vb2EvdGFza1xyXG4gKiAyLiDnibnmroogL2dlbi94eHggLOWcqOW+ruacjeWKoeaetuaehOOAgeWNleS9k+aetuaehOe8lueoiyDpg73pnIDkv53mjIHkuI3lj5hcclxuICpcclxuICogQHBhcmFtIG9yaWdpblVybCDljp/lp4vot6/lvoRcclxuICovXHJcbmNvbnN0IGFkYXB0YXRpb25VcmwgPSAob3JpZ2luVXJsPzogc3RyaW5nKSA9PiB7XHJcbiAgICAvLyDlvq7mnI3liqHmnrbmnoQg5LiN5YGa6Lev5b6E6L2s5o2iLOS4uuepuuS4jeWBmui3r+W+hOi9rOaNolxyXG4gICAgY29uc3QgaXNNaWNybyA9IGltcG9ydC5tZXRhLmVudi5WSVRFX0lTX01JQ1JPO1xyXG4gICAgaWYgKHZhbGlkYXRlTnVsbChpc01pY3JvKSB8fCBpc01pY3JvID09PSAndHJ1ZScpIHtcclxuICAgICAgICByZXR1cm4gb3JpZ2luVXJsO1xyXG4gICAgfVxyXG5cclxuICAgIC8vIOWNleS9k+aetuaehDog5Y675o6JIC9hZG1pbiDliY3nvIDvvIznlLEgVml0ZSDku6PnkIYgcmV3cml0ZSDkuI7lkI7nq68gY29udGV4dC1wYXRoIOihpeWFqFxyXG4gICAgcmV0dXJuIGAvJHtvcmlnaW5Vcmw/LnNwbGl0KCcvJykuc3BsaWNlKDIpLmpvaW4oJy8nKX1gO1xyXG59O1xyXG5cclxuLyoqXHJcbiAqIEBkZXNjcmlwdGlvbiDojrflj5bkuI3ph43lpI3nmoRpZFxyXG4gKiBAcGFyYW0gbGVuZ3RoIHsgTnVtYmVyIH0gaWTnmoTplb/luqZcclxuICogQHJldHVybiB7IFN0cmluZyB9IGlkXHJcbiAqL1xyXG5jb25zdCBnZXROb25EdXBsaWNhdGVJRCA9IChsZW5ndGggPSA4KSA9PiB7XHJcbiAgICBsZXQgaWRTdHIgPSBEYXRlLm5vdygpLnRvU3RyaW5nKDM2KTtcclxuICAgIGlkU3RyICs9IE1hdGgucmFuZG9tKCkudG9TdHJpbmcoMzYpLnN1YnN0cmluZygzLCBsZW5ndGgpO1xyXG4gICAgcmV0dXJuIGlkU3RyO1xyXG59O1xyXG5cclxuLyoqXHJcbiAqIEBkZXNjcmlwdGlvbiDmt7vliqDljZXkvY1cclxuICogQHBhcmFtIHtTdHJpbmcgfCBOdW1iZXJ9IHZhbHVlIOWAvCAxMDBcclxuICogQHBhcmFtIHtTdHJpbmd9IHVuaXQg5Y2V5L2NIHB4IGVtIHJlbVxyXG4gKi9cclxuY29uc3QgYWRkVW5pdCA9ICh2YWx1ZTogc3RyaW5nIHwgbnVtYmVyLCB1bml0ID0gJ3B4JykgPT4ge1xyXG4gICAgcmV0dXJuICFPYmplY3QuaXMoTnVtYmVyKHZhbHVlKSwgTmFOKSA/IGAke3ZhbHVlfSR7dW5pdH1gIDogdmFsdWU7XHJcbn07XHJcblxyXG4vLyDnu5/kuIDmibnph4/lr7zlh7pcclxuZXhwb3J0IGRlZmF1bHQgb3RoZXI7XHJcbiJdLCJmaWxlIjoiRDovcGlneC1wcm9qZWN0L3JlZmFjdG9yLXVpL3NyYy91dGlscy9vdGhlci50cyJ9