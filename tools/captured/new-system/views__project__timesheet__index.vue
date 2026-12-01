import { createHotContext as __vite__createHotContext } from "/@vite/client";import.meta.hot = __vite__createHotContext("/src/views/project/timesheet/index.vue");import { defineComponent as _defineComponent } from "/node_modules/.vite/deps/vue.js?v=9f3ba2ee";
import { timesheetWeeklyMatrix, timesheetRejectedPending, timesheetSubmit, timesheetToggleIsShow, loadBackfillDays, DEFAULT_BACKFILL_DAYS } from "/src/api/project/timesheet.ts";
import { useI18n } from "/node_modules/.vite/deps/vue-i18n.js?v=28adbe43";
import useCommonFunction from "/src/utils/commonFunction.ts";
import { Clock, User } from "/node_modules/.vite/deps/@element-plus_icons-vue.js?v=0fc2e3db";
import { ElMessage } from "/node_modules/.vite/deps/element-plus.js?v=c5410bcc";
import { defineComponent } from "/node_modules/.vite/deps/vue.js?v=9f3ba2ee";

import { defineAsyncComponent, ref, computed, h, nextTick, watch, onMounted, onUnmounted } from "/node_modules/.vite/deps/vue.js?v=9f3ba2ee";
const __default__ = defineComponent({ name: "ProjectTimesheetFill" });
const _sfc_main = /*@__PURE__*/ _defineComponent({
	...__default__,
	setup(__props, { expose: __expose }) {
		__expose();
		const FormDialog = defineAsyncComponent(() => import("/src/views/project/timesheet/form.vue"));
		const { t } = useI18n();
		const { fillInstruction } = useCommonFunction();
		const formDialogRef = ref();
		const loading = ref(false);
		const backfillDays = ref(DEFAULT_BACKFILL_DAYS);
		const selectedRows = ref([]);
		const tableStyle = {
			cellStyle: () => ({ padding: "4px 0" }),
			headerCellStyle: () => ({ padding: "4px 0" })
		};
		// ---------- å¨ç»´åº¦ç©éµ ----------
		const weekDays = ref([]);
		const matrixRows = ref([]);
		const dayTotals = ref([]);
		const weekTotal = ref(0);
		const tableRef = ref();
		const windowHeight = ref(window.innerHeight);
		const tableHeight = computed(() => Math.max(windowHeight.value - 300, 400));
		// ---------- é¡¹ç®ç­é ----------
		const projectFilter = ref("");
		// é¡¹ç®ä¸æéé¡¹: ä»å½åå¨ç©éµè¡æåå»é
		const projectOptions = computed(() => {
			const map = new Map();
			matrixRows.value.forEach((row) => {
				if (row.projectId != null) {
					map.set(String(row.projectId), {
						id: row.projectId,
						name: row.projectName || "-"
					});
				}
			});
			return Array.from(map.values());
		});
		// ç­éåçä»»å¡è¡ (æªéæ©é¡¹ç®æ¶å±ç¤ºå¨é¨)
		const visibleRows = computed(() => {
			if (!projectFilter.value) return matrixRows.value;
			return matrixRows.value.filter((row) => String(row.projectId) === String(projectFilter.value));
		});
		// åè®¡è¡éç­éèå¨: ä»ç»è®¡å¯è§è¡çæ¥åè®¡/å¨åè®¡ (24å°æ¶æ¥ä¸éæ ¡éªä»ç¨åç«¯å¨éæ¥åè®¡)
		const filteredDayTotals = computed(() => {
			const totals = weekDays.value.map(() => 0);
			visibleRows.value.forEach((row) => {
				(row.cells || []).forEach((c, idx) => {
					totals[idx] += Number(c?.hours || 0);
				});
			});
			return totals;
		});
		const filteredWeekTotal = computed(() => filteredDayTotals.value.reduce((a, b) => a + b, 0));
		const fmtDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
		// å½åå¨èµ·å§ (å¨ä¸)
		const currentWeekStart = computed(() => {
			const now = new Date();
			const day = now.getDay() === 0 ? 7 : now.getDay();
			const monday = new Date(now);
			monday.setDate(now.getDate() - (day - 1));
			return fmtDate(monday);
		});
		const weekStart = ref(currentWeekStart.value);
		const isCurrentWeek = computed(() => weekStart.value >= currentWeekStart.value);
		const weekRangeText = computed(() => {
			const first = new Date(weekStart.value);
			const last = new Date(first);
			last.setDate(first.getDate() + 6);
			const fmt = (d) => `${d.getMonth() + 1}æ${d.getDate()}æ¥`;
			return `${fmt(first)} - ${fmt(last)}`;
		});
		// å¨è¡¨å¤´: å¨x å æ¥æ åè¡å±ç¤º
		const weekDayNames = [
			"",
			"ä¸",
			"äº",
			"ä¸",
			"å",
			"äº",
			"å­",
			"æ¥"
		];
		const dayWeekLabel = (idx) => `å¨${weekDayNames[idx + 1]}`;
		const dayDateLabel = (idx) => {
			const day = new Date(weekDays.value[idx] || weekStart.value);
			return `${day.getMonth() + 1}/${day.getDate()}`;
		};
		const prevWeek = () => {
			const d = new Date(weekStart.value);
			d.setDate(d.getDate() - 7);
			weekStart.value = fmtDate(d);
			loadMatrix();
		};
		const nextWeek = () => {
			if (isCurrentWeek.value) return;
			const d = new Date(weekStart.value);
			d.setDate(d.getDate() + 7);
			weekStart.value = fmtDate(d);
			loadMatrix();
		};
		const goThisWeek = () => {
			weekStart.value = currentWeekStart.value;
			loadMatrix();
		};
		// å¤æ­æ¥ææ¯å¦å¨å¯å¡«æ¥çªå£å
		const isDisabledDay = (day) => {
			if (!day || !backfillDays.value) return true;
			const today = new Date();
			today.setHours(23, 59, 59, 999);
			const date = new Date(day);
			const min = new Date();
			min.setDate(min.getDate() - (backfillDays.value - 1));
			min.setHours(0, 0, 0, 0);
			return date < min || date > today;
		};
		// æ°å¢ä»»å¡
		const onAddTask = () => {
			formDialogRef.value?.openDialog(null, {});
		};
		// éä¸­è¡åå
		const onSelectionChange = (rows) => {
			selectedRows.value = rows;
		};
		// æ¹éæäº¤å®¡æ¹
		const onBatchSubmit = async () => {
			const ids = selectedRows.value.flatMap((row) => (row.cells || []).filter((c, idx) => {
				if (!c?.id) return false;
				const day = weekDays.value[idx];
				// è¶åºå¯å¡«æ¥æ¶é´èå´çä¸æäº¤
				return !isDisabledDay(day);
			}).map((c) => c.id));
			if (ids.length === 0) {
				ElMessage.warning(t("timesheet.noValidRecords"));
				return;
			}
			const totalSelected = selectedRows.value.flatMap((row) => (row.cells || []).filter((c) => c?.id).length);
			if (ids.length < totalSelected[0]) {
				ElMessage.warning(t("timesheet.onlySubmitFillable"));
			}
			try {
				await timesheetSubmit({ timesheetIds: ids });
				ElMessage.success(t("timesheet.submitSuccess"));
				selectedRows.value = [];
				await loadMatrix();
			} catch {}
		};
		const loadMatrix = async () => {
			loading.value = true;
			try {
				const { data } = await timesheetWeeklyMatrix({ weekStart: weekStart.value });
				weekDays.value = data?.days || [];
				const rows = data?.rows || [];
				dayTotals.value = (data?.dayTotals || []).map((v) => Number(v || 0));
				weekTotal.value = Number(data?.weekTotal || 0);
				matrixRows.value = rows;
				// æéé¡¹ç®æ¬å¨æ ä»»å¡è¡æ¶èªå¨æ¸ç©ºç­é
				if (projectFilter.value && !projectOptions.value.some((p) => String(p.id) === String(projectFilter.value))) {
					projectFilter.value = "";
				}
			} catch {
				weekDays.value = [];
				matrixRows.value = [];
				dayTotals.value = [];
				weekTotal.value = 0;
			} finally {
				loading.value = false;
			}
		};
		// ååæ ¼åå¼
		const cellOf = (row, idx) => row.cells?.[idx] || {};
		const cellHours = (row, idx) => cellOf(row, idx).hours;
		const cellStatus = (row, idx) => cellOf(row, idx).status || "NONE";
		// å®¡æ¹ç¶ææ å°
		const timesheetStatusLabelMap = {
			DRAFT: "timesheet.draft",
			REJECTED: "timesheet.rejected",
			SUBMITTED: "timesheet.submitted",
			APPROVED: "timesheet.approved"
		};
		// hover tooltip åå®¹: åºå®å­æ®µåè¡å±ç¤º
		const cellTooltipContent = (row, idx) => {
			const cell = cellOf(row, idx);
			if (!cell.id) return "";
			const parts = [];
			parts.push(`${t("timesheet.workHours")}: ${cell.hours ?? 0}h`);
			const st = cell.status;
			const stLabel = st ? t(timesheetStatusLabelMap[st] || st) : "-";
			parts.push(`${t("timesheet.status")}: ${stLabel}`);
			if (cell.desc) {
				parts.push(`${t("timesheet.workDesc")}: ${cell.desc}`);
			}
			// ä½¿ç¨ <em> åè£¹å­æ®µåï¼åºç¨ tooltip ä¸»é¢è²é«äº®
			return parts.map((line) => line.replace(/^([^:]+):/, "<em>$1</em>:")).join("\n");
		};
		// ç¹å»ååæ ¼æå¼å¡«æ¥å¼¹çª
		const onCellClick = (row, idx) => {
			if (row._isSummary || row.taskDisabled) return;
			const day = weekDays.value[idx];
			if (isDisabledDay(day)) return;
			const cell = cellOf(row, idx);
			const dayTotal = dayTotals.value[idx] ?? 0;
			if (cell.id) {
				const record = {
					id: cell.id,
					workDate: day,
					workHours: cell.hours,
					workDesc: cell.desc,
					confirmFlag: cell.confirmFlag,
					status: cell.status
				};
				formDialogRef.value?.openDialog(record, {
					workDate: day,
					wbsTaskId: row.taskId,
					dayTotal
				});
			} else {
				formDialogRef.value?.openDialog(null, {
					workDate: day,
					wbsTaskId: row.taskId,
					disableTaskSelect: true,
					dayTotal
				});
			}
		};
		const spanMethod = () => ({
			rowspan: 1,
			colspan: 1
		});
		// åè®¡è¡åå®¹ï¼checkbox åç©ºãç¬¬1åæ¾ç¤ºâæ¥åè®¡âãå3ååå¹¶ãåé¢ä¸ºæ¥åè®¡å¼åå¨åè®¡å¼
		// åºå®åé¡ºåº: 0 checkbox / 1 # / 2 ä»»å¡ / 3 ç¶æ / 4 å·¥æ¶æå¥ / 5 è®¡åå¼å§ / 6 è®¡åç»æ / 7 å»¶æç¶æ / 8~14 å¨ä¸~å¨æ¥ / 15 å¨åè®¡
		const getSummary = (param) => {
			return param.columns.map((column, index) => {
				if (index <= 1 || index >= 3 && index <= 7) return "";
				if (index === 2) return t("timesheet.dayTotal");
				if (index >= 8 && index <= 14) {
					const val = filteredDayTotals.value[index - 8] ?? 0;
					// è¶è¿16å°æ¶æ æ©è²è­¦å
					if (val > 16) {
						return h("span", { class: "summary-warning" }, `${val}`);
					}
					return val;
				}
				if (index === 15) return `${filteredWeekTotal.value}h`;
				return "";
			});
		};
		// åè®¡è¡: åå¹¶ç¬¬1~3åï¼# + ä»»å¡ + ç¶æï¼ï¼ç¬¬0åï¼checkboxï¼åç¬ç©ºååæ ¼
		const summarySpanMethod = ({ columnIndex }) => {
			if (columnIndex === 1) {
				return {
					rowspan: 1,
					colspan: 3
				};
			}
			if (columnIndex >= 2 && columnIndex <= 3) {
				return {
					rowspan: 0,
					colspan: 0
				};
			}
			return {
				rowspan: 1,
				colspan: 1
			};
		};
		// æ¥æå½ä¸åä¸ºå½å¤©é¶ç¹ (å¼å®¹ YYYY-MM-DD / YYYY-MM-DD HH:mm:ss ç­æ ¼å¼)
		const toDayStart = (val) => {
			if (!val) return null;
			const d = new Date(String(val).replace(/-/g, "/").replace(/T.*$/, "").slice(0, 10));
			if (isNaN(d.getTime())) return null;
			d.setHours(0, 0, 0, 0);
			return d;
		};
		// ä»å½ä»å¤© > è®¡åç»ææ¶é´è§ä¸ºè¶æå»¶æ (çº¢ç¯), å¶ä½ä¸ºæ­£å¸¸ (ç»¿ç¯)
		const isTaskDelayed = (row) => {
			const end = toDayStart(row.endDate);
			if (!end) return false;
			const today = new Date();
			today.setHours(0, 0, 0, 0);
			return today.getTime() > end.getTime();
		};
		// ä»»å¡ç¶ææ å° el-tag type
		const taskStatusTagType = (status) => {
			const map = {
				UNRELEASED: "info",
				NOT_STARTED: "primary",
				IN_PROGRESS: "primary",
				PAUSED: "danger",
				PENDING_REVIEW: "warning",
				CLOSED: "success"
			};
			return map[status] || "primary";
		};
		const isSelectable = () => true;
		// ---------- é©³åæ¸åæ  ----------
		const broadcastCollapsed = ref(false);
		const showAllMode = ref(false);
		const rejectedList = ref([]);
		const hoveredRejectId = ref(null);
		let refreshTimer = null;
		// å¤æ­é©³åè®°å½æ¯å¦è¶åºå¯å¡«æ¥æ¶é
		const isOutsideFillableWindow = (item) => {
			const day = item.workDate;
			if (!day) return true;
			const date = new Date(day);
			const today = new Date();
			today.setHours(23, 59, 59, 999);
			const min = new Date();
			min.setDate(min.getDate() - (backfillDays.value - 1));
			min.setHours(0, 0, 0, 0);
			return date < min || date > today;
		};
		// å·²è¿æ»¤çé©³åæ¸å
		// - å¨æ¾ç¤ºæ¨¡å¼ï¼æ¾ç¤ºææå¾ç¡®è®¤
		// - æ¾ç¤ºé¨åæ¨¡å¼ï¼å¡«åæ¶é´èå´åçé»è®¤å±ç¤ºï¼äºè§æéä¸­çå±ç¤ºï¼æªéä¸­çéè
		const filteredRejectedList = computed(() => {
			if (showAllMode.value) {
				return rejectedList.value;
			}
			return rejectedList.value.filter((item) => {
				if (isOutsideFillableWindow(item)) {
					// è¶åºèå´ï¼æ isShow è¿æ»¤
					return item.isShow !== "N";
				}
				// å¨èå´åï¼å§ç»æ¾ç¤º
				return true;
			});
		});
		// å±ç¤ºæ°é
		const visibleCount = computed(() => filteredRejectedList.value.length);
		// æ»æ°é
		const totalCount = computed(() => rejectedList.value.length);
		// åæ¢ isshow ç¶æï¼æ¬å°æ´æ°ï¼é¿åéæ°è¯·æ±å¨é¨æ°æ®ï¼
		const onToggleIsShow = async (item) => {
			try {
				await timesheetToggleIsShow(item.id);
				item.isShow = item.isShow === "Y" ? "N" : "Y";
			} catch {}
		};
		// å¡çhoverèå¨
		const onRejectHover = (item) => {
			hoveredRejectId.value = item.id;
		};
		const onRejectLeave = () => {
			hoveredRejectId.value = null;
		};
		const loadRejected = async () => {
			try {
				const { data } = await timesheetRejectedPending();
				rejectedList.value = data || [];
			} catch {
				rejectedList.value = [];
			}
			// æé©³åæ¶é´ææ°æåº
			rejectedList.value.sort((a, b) => (b.approveTime || "").localeCompare(a.approveTime || ""));
		};
		// æ¯30sèªå¨å·æ°é©³åæ¸å
		const startRefresh = () => {
			stopRefresh();
			refreshTimer = setInterval(() => {
				loadRejected();
			}, 3e4);
		};
		const stopRefresh = () => {
			if (refreshTimer) {
				clearInterval(refreshTimer);
				refreshTimer = null;
			}
		};
		// å¤´åæå­ï¼åé©³åäººå§åé¦å­æ¯æç¬¬ä¸ä¸ªå­ç¬¦
		const avatarText = (name) => {
			if (!name) return "?";
			return name.trim().charAt(0).toUpperCase();
		};
		// æ ¼å¼åé©³åæ¶é´
		const formatRejectTime = (time) => {
			if (!time) return "-";
			return time.replace("T", " ").substring(0, 19);
		};
		// ---------- è¡¨æ ¼é«åº¦: å æ»¡å©ä½ç©ºé´ï¼è¡¨å¤´åºå® + åè®¡è¡ sticky å¨æåºç«¯ ----------
		const onWindowResize = () => {
			windowHeight.value = window.innerHeight;
		};
		// æ°æ®å è½½ãä¾§è¾¹æ å±å¼/æå åå¼ºå¶å·æ°è¡¨æ ¼å¸å±
		const refreshTableLayout = () => {
			nextTick(() => {
				tableRef.value?.doLayout();
			});
		};
		watch(matrixRows, refreshTableLayout, { deep: true });
		watch(broadcastCollapsed, refreshTableLayout);
		// ---------- åå§å ----------
		const loadAll = async () => {
			await Promise.all([
				loadMatrix(),
				loadRejected(),
				loadBackfill()
			]);
		};
		const loadBackfill = async () => {
			backfillDays.value = await loadBackfillDays();
		};
		onMounted(() => {
			windowHeight.value = window.innerHeight;
			window.addEventListener("resize", onWindowResize);
			loadAll().then(refreshTableLayout);
			startRefresh();
		});
		onUnmounted(() => {
			window.removeEventListener("resize", onWindowResize);
			stopRefresh();
		});
		const __returned__ = {
			FormDialog,
			t,
			fillInstruction,
			formDialogRef,
			loading,
			backfillDays,
			selectedRows,
			tableStyle,
			weekDays,
			matrixRows,
			dayTotals,
			weekTotal,
			tableRef,
			windowHeight,
			tableHeight,
			projectFilter,
			projectOptions,
			visibleRows,
			filteredDayTotals,
			filteredWeekTotal,
			fmtDate,
			currentWeekStart,
			weekStart,
			isCurrentWeek,
			weekRangeText,
			weekDayNames,
			dayWeekLabel,
			dayDateLabel,
			prevWeek,
			nextWeek,
			goThisWeek,
			isDisabledDay,
			onAddTask,
			onSelectionChange,
			onBatchSubmit,
			loadMatrix,
			cellOf,
			cellHours,
			cellStatus,
			timesheetStatusLabelMap,
			cellTooltipContent,
			onCellClick,
			spanMethod,
			getSummary,
			summarySpanMethod,
			toDayStart,
			isTaskDelayed,
			taskStatusTagType,
			isSelectable,
			broadcastCollapsed,
			showAllMode,
			rejectedList,
			hoveredRejectId,
			get refreshTimer() {
				return refreshTimer;
			},
			set refreshTimer(v) {
				refreshTimer = v;
			},
			isOutsideFillableWindow,
			filteredRejectedList,
			visibleCount,
			totalCount,
			onToggleIsShow,
			onRejectHover,
			onRejectLeave,
			loadRejected,
			startRefresh,
			stopRefresh,
			avatarText,
			formatRejectTime,
			onWindowResize,
			refreshTableLayout,
			loadAll,
			loadBackfill,
			get Clock() {
				return Clock;
			},
			get User() {
				return User;
			}
		};
		Object.defineProperty(__returned__, "__isScriptSetup", {
			enumerable: false,
			value: true
		});
		return __returned__;
	}
});
import { createCommentVNode as _createCommentVNode, resolveComponent as _resolveComponent, createVNode as _createVNode, toDisplayString as _toDisplayString, createElementVNode as _createElementVNode, createTextVNode as _createTextVNode, withCtx as _withCtx, normalizeProps as _normalizeProps, guardReactiveProps as _guardReactiveProps, renderList as _renderList, Fragment as _Fragment, openBlock as _openBlock, createElementBlock as _createElementBlock, createBlock as _createBlock, normalizeClass as _normalizeClass, resolveDirective as _resolveDirective, withDirectives as _withDirectives, withModifiers as _withModifiers, normalizeStyle as _normalizeStyle } from "/node_modules/.vite/deps/vue.js?v=9f3ba2ee";
const _hoisted_1 = { class: "layout-padding" };
const _hoisted_2 = { class: "layout-padding-auto layout-padding-view" };
const _hoisted_3 = { class: "week-range" };
const _hoisted_4 = { class: "area-main" };
const _hoisted_5 = { class: "area-left" };
const _hoisted_6 = { class: "mb8" };
const _hoisted_7 = { class: "flex items-center gap-8" };
const _hoisted_8 = { class: "table-container" };
const _hoisted_9 = { class: "task-cell" };
const _hoisted_10 = ["title"];
const _hoisted_11 = {
	key: 1,
	class: "cell-empty"
};
const _hoisted_12 = { class: "row-hours-input" };
const _hoisted_13 = {
	key: 1,
	class: "cell-empty"
};
const _hoisted_14 = { class: "day-header" };
const _hoisted_15 = { class: "day-date" };
const _hoisted_16 = ["onClick"];
const _hoisted_17 = {
	key: 1,
	class: "cell-empty"
};
const _hoisted_18 = { class: "row-total" };
const _hoisted_19 = { class: "right-header" };
const _hoisted_20 = {
	key: 0,
	class: "right-title"
};
const _hoisted_21 = { class: "right-title-count" };
const _hoisted_22 = {
	key: 0,
	class: "right-body"
};
const _hoisted_23 = ["onMouseenter"];
const _hoisted_24 = { class: "broadcast-card-header" };
const _hoisted_25 = { class: "broadcast-avatar" };
const _hoisted_26 = { class: "broadcast-header-main" };
const _hoisted_27 = { class: "broadcast-title-row" };
const _hoisted_28 = ["title"];
const _hoisted_29 = { class: "broadcast-meta-row" };
const _hoisted_30 = { class: "broadcast-meta" };
const _hoisted_31 = { class: "broadcast-meta" };
const _hoisted_32 = {
	key: 0,
	class: "broadcast-card-actions"
};
const _hoisted_33 = { class: "broadcast-expired" };
const _hoisted_34 = ["onClick"];
const _hoisted_35 = { class: "broadcast-card-body" };
const _hoisted_36 = { class: "broadcast-info-row" };
const _hoisted_37 = { class: "broadcast-info-label" };
const _hoisted_38 = { class: "broadcast-info-value" };
const _hoisted_39 = { class: "broadcast-comment-box" };
const _hoisted_40 = { class: "broadcast-comment-label" };
const _hoisted_41 = { class: "broadcast-comment-text" };
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
	const _component_el_button = _resolveComponent("el-button");
	const _component_el_form_item = _resolveComponent("el-form-item");
	const _component_el_tag = _resolveComponent("el-tag");
	const _component_el_form = _resolveComponent("el-form");
	const _component_el_row = _resolveComponent("el-row");
	const _component_el_alert = _resolveComponent("el-alert");
	const _component_el_option = _resolveComponent("el-option");
	const _component_el_select = _resolveComponent("el-select");
	const _component_right_toolbar = _resolveComponent("right-toolbar");
	const _component_el_table_column = _resolveComponent("el-table-column");
	const _component_el_tooltip = _resolveComponent("el-tooltip");
	const _component_el_table = _resolveComponent("el-table");
	const _component_el_switch = _resolveComponent("el-switch");
	const _component_Placeholder = _resolveComponent("Placeholder");
	const _component_el_icon = _resolveComponent("el-icon");
	const _directive_loading = _resolveDirective("loading");
	return _openBlock(), _createElementBlock("div", _hoisted_1, [_createElementVNode("div", _hoisted_2, [
		_createCommentVNode(" 1. æä¸æ¹: å¨éæ©æ¡ "),
		_createVNode(_component_el_row, {
			class: "ml10 mb8",
			align: "middle",
			justify: "space-between"
		}, {
			default: _withCtx(() => [_createVNode(_component_el_form, { inline: true }, {
				default: _withCtx(() => [_createVNode(_component_el_form_item, null, {
					default: _withCtx(() => [
						_createVNode(_component_el_button, {
							circle: "",
							icon: "arrow-left",
							size: "small",
							onClick: $setup.prevWeek
						}),
						_createElementVNode(
							"span",
							_hoisted_3,
							_toDisplayString($setup.weekRangeText),
							1
							/* TEXT */
						),
						_createVNode(_component_el_button, {
							disabled: $setup.isCurrentWeek,
							circle: "",
							icon: "arrow-right",
							size: "small",
							onClick: $setup.nextWeek
						}, null, 8, ["disabled"]),
						_createVNode(_component_el_button, {
							class: "ml10",
							size: "small",
							onClick: $setup.goThisWeek
						}, {
							default: _withCtx(() => [_createTextVNode(
								_toDisplayString($setup.t("timesheet.thisWeek")),
								1
								/* TEXT */
							)]),
							_: 1
						})
					]),
					_: 1
				}), _createVNode(_component_el_form_item, null, {
					default: _withCtx(() => [_createVNode(_component_el_tag, { type: "info" }, {
						default: _withCtx(() => [_createTextVNode(
							_toDisplayString($setup.t("timesheet.backfillLimitTip", { days: $setup.backfillDays })),
							1
							/* TEXT */
						)]),
						_: 1
					})]),
					_: 1
				})]),
				_: 1
			})]),
			_: 1
		}),
		_createCommentVNode(" 2. ä¸æ¹æ´ä½è¡¨å1: å·¦åæ´ä½è¡¨å2ï¼å³åå¾ç¡®è®¤æ¸å "),
		_createElementVNode("div", _hoisted_4, [
			_createCommentVNode(" å·¦ä¾§æ´ä½è¡¨å2: ä»ä¸å°ä¸ -> ç¼è¾è¯´æãæ°å¢æé®+å·æ°ãå¡«æ¥è¡¨å "),
			_createElementVNode("div", _hoisted_5, [
				_createCommentVNode(" ç¼è¾è¯´æ "),
				_createElementVNode("div", _hoisted_6, [_createVNode(
					_component_el_alert,
					_normalizeProps(_guardReactiveProps($setup.fillInstruction($setup.t("timesheet.fillInstruction")))),
					null,
					16
					/* FULL_PROPS */
				)]),
				_createCommentVNode(" æ°å¢æé® + æäº¤å®¡æ¹ + å·æ°toolbar "),
				_createVNode(_component_el_row, {
					class: "mb8",
					align: "middle",
					justify: "space-between"
				}, {
					default: _withCtx(() => [_createElementVNode("div", _hoisted_7, [
						_createCommentVNode(" é¡¹ç®ç­é: ç­éå½åå¨å¯å¡«æ¥ä»»å¡ "),
						_createVNode(_component_el_select, {
							modelValue: $setup.projectFilter,
							"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $setup.projectFilter = $event),
							placeholder: $setup.t("timesheet.filterProjectTip"),
							class: "ml10 project-filter",
							clearable: "",
							filterable: ""
						}, {
							default: _withCtx(() => [(_openBlock(true), _createElementBlock(
								_Fragment,
								null,
								_renderList($setup.projectOptions, (p) => {
									return _openBlock(), _createBlock(_component_el_option, {
										key: p.id,
										label: p.name,
										value: p.id
									}, null, 8, ["label", "value"]);
								}),
								128
								/* KEYED_FRAGMENT */
							))]),
							_: 1
						}, 8, ["modelValue", "placeholder"]),
						_createVNode(_component_el_button, {
							type: "primary",
							class: "ml10",
							onClick: $setup.onAddTask
						}, {
							default: _withCtx(() => [_createTextVNode(
								_toDisplayString($setup.t("timesheet.addTaskBtn")),
								1
								/* TEXT */
							)]),
							_: 1
						}),
						_createVNode(_component_el_button, {
							type: "success",
							disabled: $setup.selectedRows.length === 0,
							onClick: $setup.onBatchSubmit
						}, {
							default: _withCtx(() => [_createTextVNode(
								_toDisplayString($setup.t("timesheet.batchSubmitBtn")),
								1
								/* TEXT */
							)]),
							_: 1
						}, 8, ["disabled"])
					]), _createVNode(_component_right_toolbar, {
						onQueryTable: $setup.loadAll,
						search: false
					})]),
					_: 1
				}),
				_createCommentVNode(" å¡«æ¥è¡¨å: è¡¨å¤´åºå® + ä½æ»å¨ + åè®¡è¡å¨æåºç«¯ "),
				_createElementVNode("div", _hoisted_8, [_withDirectives((_openBlock(), _createBlock(_component_el_table, {
					ref: "tableRef",
					data: $setup.visibleRows,
					"cell-style": $setup.tableStyle.cellStyle,
					"header-cell-style": $setup.tableStyle.headerCellStyle,
					height: $setup.tableHeight,
					"span-method": $setup.spanMethod,
					"summary-method": $setup.getSummary,
					"summary-span-method": $setup.summarySpanMethod,
					"show-summary": "",
					onSelectionChange: $setup.onSelectionChange,
					border: "",
					style: { "width": "100%" }
				}, {
					default: _withCtx(() => [
						_createVNode(_component_el_table_column, {
							type: "selection",
							width: "50",
							fixed: "left",
							selectable: $setup.isSelectable
						}),
						_createVNode(_component_el_table_column, {
							label: "#",
							width: "42",
							align: "center",
							fixed: "left"
						}, {
							default: _withCtx(({ $index }) => [_createElementVNode(
								"span",
								null,
								_toDisplayString($index + 1),
								1
								/* TEXT */
							)]),
							_: 1
						}),
						_createVNode(_component_el_table_column, {
							label: $setup.t("timesheet.taskColumn"),
							"min-width": "180",
							fixed: "left"
						}, {
							default: _withCtx(({ row }) => [_createElementVNode("div", _hoisted_9, [_createElementVNode("div", {
								class: "task-name",
								title: row.taskName
							}, _toDisplayString(row.taskName), 9, _hoisted_10), _createVNode(_component_el_tag, {
								type: row.projectType === "PUBLIC" ? "warning" : "primary",
								size: "small"
							}, {
								default: _withCtx(() => [_createTextVNode(
									_toDisplayString(row.projectName || "-"),
									1
									/* TEXT */
								)]),
								_: 2
							}, 1032, ["type"])])]),
							_: 1
						}, 8, ["label"]),
						_createVNode(_component_el_table_column, {
							label: $setup.t("timesheet.status"),
							width: "80",
							align: "center",
							fixed: "left"
						}, {
							default: _withCtx(({ row }) => [row.status ? (_openBlock(), _createBlock(_component_el_tag, {
								key: 0,
								type: $setup.taskStatusTagType(row.status),
								size: "small",
								effect: "plain"
							}, {
								default: _withCtx(() => [_createTextVNode(
									_toDisplayString($setup.t(`timesheet.taskStatus${row.status}`)),
									1
									/* TEXT */
								)]),
								_: 2
							}, 1032, ["type"])) : (_openBlock(), _createElementBlock("span", _hoisted_11, "â"))]),
							_: 1
						}, 8, ["label"]),
						_createVNode(_component_el_table_column, {
							label: $setup.t("timesheet.workInput"),
							align: "center",
							fixed: "left",
							width: "110"
						}, {
							default: _withCtx(({ row }) => [_createElementVNode(
								"span",
								_hoisted_12,
								_toDisplayString(row.filledHours ?? 0) + " / " + _toDisplayString(row.planDuration ?? "-"),
								1
								/* TEXT */
							)]),
							_: 1
						}, 8, ["label"]),
						_createVNode(_component_el_table_column, {
							label: $setup.t("timesheet.planStartDate"),
							align: "center",
							fixed: "left",
							width: "110"
						}, {
							default: _withCtx(({ row }) => [_createElementVNode(
								"span",
								null,
								_toDisplayString(row.startDate || "-"),
								1
								/* TEXT */
							)]),
							_: 1
						}, 8, ["label"]),
						_createVNode(_component_el_table_column, {
							label: $setup.t("timesheet.planEndDate"),
							align: "center",
							fixed: "left",
							width: "110"
						}, {
							default: _withCtx(({ row }) => [_createElementVNode(
								"span",
								null,
								_toDisplayString(row.endDate || "-"),
								1
								/* TEXT */
							)]),
							_: 1
						}, 8, ["label"]),
						_createVNode(_component_el_table_column, {
							label: $setup.t("timesheet.delayStatus"),
							align: "center",
							fixed: "left",
							width: "96"
						}, {
							default: _withCtx(({ row }) => [row.startDate || row.endDate ? (_openBlock(), _createElementBlock(
								"span",
								{
									key: 0,
									class: _normalizeClass(["delay-light", $setup.isTaskDelayed(row) ? "is-delayed" : "is-normal"])
								},
								null,
								2
								/* CLASS */
							)) : (_openBlock(), _createElementBlock("span", _hoisted_13, "â"))]),
							_: 1
						}, 8, ["label"]),
						(_openBlock(true), _createElementBlock(
							_Fragment,
							null,
							_renderList($setup.weekDays, (day, idx) => {
								return _openBlock(), _createBlock(
									_component_el_table_column,
									{
										key: day,
										align: "center",
										width: "88"
									},
									{
										header: _withCtx(() => [_createElementVNode("div", _hoisted_14, [
											_createTextVNode(
												_toDisplayString($setup.dayWeekLabel(idx)),
												1
												/* TEXT */
											),
											_cache[3] || (_cache[3] = _createElementVNode(
												"br",
												null,
												null,
												-1
												/* CACHED */
											)),
											_createElementVNode(
												"span",
												_hoisted_15,
												_toDisplayString($setup.dayDateLabel(idx)),
												1
												/* TEXT */
											)
										])]),
										default: _withCtx(({ row }) => [_createElementVNode("div", {
											class: _normalizeClass(["fill-cell", {
												"fill-cell-disabled": $setup.isDisabledDay(day) || row.taskDisabled,
												"cell-highlight": $setup.cellOf(row, idx).id && $setup.cellOf(row, idx).id === $setup.hoveredRejectId
											}]),
											onClick: ($event) => $setup.onCellClick(row, idx)
										}, [_createVNode(_component_el_tooltip, {
											content: $setup.cellTooltipContent(row, idx),
											disabled: !$setup.cellOf(row, idx).id,
											placement: "top",
											"popper-class": "cell-tooltip-popper",
											"raw-content": ""
										}, {
											default: _withCtx(() => [$setup.cellHours(row, idx) != null ? (_openBlock(), _createElementBlock(
												"span",
												{
													key: 0,
													class: _normalizeClass(["cell-st-" + $setup.cellStatus(row, idx), "cell-hours"])
												},
												_toDisplayString($setup.cellHours(row, idx)),
												3
												/* TEXT, CLASS */
											)) : $setup.isDisabledDay(day) || row.taskDisabled ? (_openBlock(), _createElementBlock("span", _hoisted_17, "â")) : _createCommentVNode("v-if", true)]),
											_: 2
										}, 1032, ["content", "disabled"])], 10, _hoisted_16)]),
										_: 2
									},
									1024
									/* DYNAMIC_SLOTS */
								);
							}),
							128
							/* KEYED_FRAGMENT */
						)),
						_createVNode(_component_el_table_column, {
							label: $setup.t("timesheet.weekTotalLabel"),
							align: "center",
							width: "80"
						}, {
							default: _withCtx(({ row }) => [_createElementVNode(
								"span",
								_hoisted_18,
								_toDisplayString(row.total) + "h",
								1
								/* TEXT */
							)]),
							_: 1
						}, 8, ["label"])
					]),
					_: 1
				}, 8, [
					"data",
					"cell-style",
					"header-cell-style",
					"height"
				])), [[_directive_loading, $setup.loading]])])
			]),
			_createCommentVNode(" å³ä¾§: å¾ç¡®è®¤æ¸å (é©³åæ¸å) "),
			_createElementVNode(
				"div",
				{
					style: _normalizeStyle({ width: $setup.broadcastCollapsed ? "44px" : "248px" }),
					class: "area-right"
				},
				[_createElementVNode("div", _hoisted_19, [
					!$setup.broadcastCollapsed ? (_openBlock(), _createElementBlock("span", _hoisted_20, [_createTextVNode(
						_toDisplayString($setup.t("timesheet.broadcastTitle")) + " ",
						1
						/* TEXT */
					), _createElementVNode(
						"span",
						_hoisted_21,
						"(" + _toDisplayString($setup.visibleCount) + " / " + _toDisplayString($setup.totalCount) + ")",
						1
						/* TEXT */
					)])) : _createCommentVNode("v-if", true),
					!$setup.broadcastCollapsed ? (_openBlock(), _createBlock(_component_el_switch, {
						key: 1,
						modelValue: $setup.showAllMode,
						"onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => $setup.showAllMode = $event),
						size: "small",
						style: {
							"--el-switch-on-color": "#409eff",
							"--el-switch-off-color": "#dcdfe6"
						},
						title: $setup.showAllMode ? $setup.t("timesheet.showAll") : $setup.t("timesheet.showPartial")
					}, null, 8, ["modelValue", "title"])) : _createCommentVNode("v-if", true),
					_createVNode(_component_el_button, {
						icon: $setup.broadcastCollapsed ? "d-arrow-right" : "d-arrow-left",
						link: "",
						size: "small",
						onClick: _cache[2] || (_cache[2] = ($event) => $setup.broadcastCollapsed = !$setup.broadcastCollapsed)
					}, null, 8, ["icon"])
				]), !$setup.broadcastCollapsed ? (_openBlock(), _createElementBlock("div", _hoisted_22, [$setup.filteredRejectedList.length === 0 ? (_openBlock(), _createBlock(_component_Placeholder, {
					key: 0,
					variant: "compact",
					title: $setup.t("timesheet.noRejected")
				}, null, 8, ["title"])) : _createCommentVNode("v-if", true), (_openBlock(true), _createElementBlock(
					_Fragment,
					null,
					_renderList($setup.filteredRejectedList, (item) => {
						return _openBlock(), _createElementBlock("div", {
							key: item.id,
							class: _normalizeClass(["broadcast-card", { "broadcast-card-hover": $setup.hoveredRejectId === item.id }]),
							onMouseenter: ($event) => $setup.onRejectHover(item),
							onMouseleave: $setup.onRejectLeave
						}, [
							_createElementVNode("div", _hoisted_24, [
								_createElementVNode(
									"div",
									_hoisted_25,
									_toDisplayString($setup.avatarText(item.approverName)),
									1
									/* TEXT */
								),
								_createElementVNode("div", _hoisted_26, [_createElementVNode("div", _hoisted_27, [_createElementVNode("span", {
									class: "broadcast-task-name",
									title: item.taskName
								}, _toDisplayString(item.taskName || "-"), 9, _hoisted_28)]), _createElementVNode("div", _hoisted_29, [_createElementVNode("span", _hoisted_30, [_createVNode(_component_el_icon, { size: 12 }, {
									default: _withCtx(() => [_createVNode($setup["User"])]),
									_: 1
								}), _createTextVNode(
									" " + _toDisplayString(item.approverName || "-"),
									1
									/* TEXT */
								)]), _createElementVNode("span", _hoisted_31, [_createVNode(_component_el_icon, { size: 12 }, {
									default: _withCtx(() => [_createVNode($setup["Clock"])]),
									_: 1
								}), _createTextVNode(
									" " + _toDisplayString($setup.formatRejectTime(item.approveTime)),
									1
									/* TEXT */
								)])])]),
								_createCommentVNode(" è¶åºå¯å¡«æ¥æ¶éçé©³åå¡çæ¾ç¤ºâå·²è¿æâæç¤º + äºè§ææ¶èæé® "),
								$setup.isOutsideFillableWindow(item) ? (_openBlock(), _createElementBlock("div", _hoisted_32, [_createElementVNode(
									"span",
									_hoisted_33,
									_toDisplayString($setup.t("timesheet.expired")),
									1
									/* TEXT */
								), _createVNode(_component_el_tooltip, {
									content: item.isShow === "Y" ? $setup.t("timesheet.starHide") : $setup.t("timesheet.starShow"),
									placement: "top"
								}, {
									default: _withCtx(() => [_createElementVNode("span", {
										class: _normalizeClass(["broadcast-star", { "broadcast-star-active": item.isShow === "Y" }]),
										onClick: _withModifiers(($event) => $setup.onToggleIsShow(item), ["stop"])
									}, "â", 10, _hoisted_34)]),
									_: 2
								}, 1032, ["content"])])) : _createCommentVNode("v-if", true)
							]),
							_cache[4] || (_cache[4] = _createElementVNode(
								"div",
								{ class: "broadcast-card-divider" },
								null,
								-1
								/* CACHED */
							)),
							_createElementVNode("div", _hoisted_35, [_createElementVNode("div", _hoisted_36, [_createElementVNode(
								"span",
								_hoisted_37,
								_toDisplayString($setup.t("timesheet.workDate")),
								1
								/* TEXT */
							), _createElementVNode(
								"span",
								_hoisted_38,
								_toDisplayString(item.workDate || "-"),
								1
								/* TEXT */
							)]), _createElementVNode("div", _hoisted_39, [_createElementVNode(
								"span",
								_hoisted_40,
								_toDisplayString($setup.t("timesheet.opinionLabel")),
								1
								/* TEXT */
							), _createElementVNode(
								"span",
								_hoisted_41,
								_toDisplayString(item.rejectComment || "-"),
								1
								/* TEXT */
							)])])
						], 42, _hoisted_23);
					}),
					128
					/* KEYED_FRAGMENT */
				))])) : _createCommentVNode("v-if", true)],
				4
				/* STYLE */
			)
		])
	]), _createVNode(
		$setup["FormDialog"],
		{
			onRefresh: $setup.loadAll,
			ref: "formDialogRef"
		},
		null,
		512
		/* NEED_PATCH */
	)]);
}
import "/src/views/project/timesheet/index.vue?vue&type=style&index=0&scoped=f52c6b10&lang.css";
import "/src/views/project/timesheet/index.vue?vue&type=style&index=1&lang.css";
_sfc_main.__hmrId = "f52c6b10";
typeof __VUE_HMR_RUNTIME__ !== "undefined" && __VUE_HMR_RUNTIME__.createRecord(_sfc_main.__hmrId, _sfc_main);
import.meta.hot.on("file-changed", ({ file }) => {
	__VUE_HMR_RUNTIME__.CHANGED_FILE = file;
});
import.meta.hot.accept((mod) => {
	if (!mod) return;
	const { default: updated, _rerender_only } = mod;
	if (_rerender_only) {
		__VUE_HMR_RUNTIME__.rerender(updated.__hmrId, updated.render);
	} else {
		__VUE_HMR_RUNTIME__.reload(updated.__hmrId, updated);
	}
});
import _export_sfc from "/@id/__x00__plugin-vue:export-helper";
export default /*#__PURE__*/ _export_sfc(_sfc_main, [
	["render", _sfc_render],
	["__scopeId", "data-v-f52c6b10"],
	["__file", "D:/pigx-project/refactor-ui/src/views/project/timesheet/index.vue"]
]);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJtYXBwaW5ncyI6IjtBQTRPQTtBQUNBO0FBQ0E7QUFDQTtBQUNBOzs7Ozs7Ozs7RUFFQTtFQUVBO0VBQ0E7RUFFQTtFQUNBO0VBQ0E7RUFDQTtFQUVBO0dBQ0E7R0FDQTtFQUNBOztFQUdBO0VBQ0E7RUFDQTtFQUNBO0VBQ0E7RUFDQTtFQUNBOztFQUdBOztFQUVBO0dBQ0E7R0FDQTtJQUNBO0tBQ0E7TUFBQTtNQUFBO0tBQUE7SUFDQTtHQUNBO0dBQ0E7RUFDQTs7RUFFQTtHQUNBO0dBQ0E7RUFDQTs7RUFFQTtHQUNBO0dBQ0E7SUFDQTtLQUNBO0lBQ0E7R0FDQTtHQUNBO0VBQ0E7RUFDQTtFQUVBOztFQUdBO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7R0FDQTtFQUNBO0VBRUE7RUFFQTtFQUVBO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7R0FDQTtFQUNBOztFQUdBO0dBQUE7R0FBQTtHQUFBO0dBQUE7R0FBQTtHQUFBO0dBQUE7R0FBQTtFQUFBO0VBQ0E7RUFDQTtHQUNBO0dBQ0E7RUFDQTtFQUVBO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7RUFDQTtFQUVBO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7R0FDQTtFQUNBO0VBRUE7R0FDQTtHQUNBO0VBQ0E7O0VBR0E7R0FDQTtHQUNBO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7R0FDQTtHQUNBO0VBQ0E7O0VBR0E7R0FDQTtFQUNBOztFQUdBO0dBQ0E7RUFDQTs7RUFHQTtHQUNBLGlEQUNBLGlCQUNBO0lBQ0E7SUFDQTs7SUFFQTtHQUNBLEdBQ0EsZ0JBQ0E7R0FDQTtJQUNBO0lBQ0E7R0FDQTtHQUNBO0dBQ0E7SUFDQTtHQUNBO0dBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtHQUNBLFNBRUE7RUFDQTtFQUVBO0dBQ0E7R0FDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTs7SUFFQTtLQUNBO0lBQ0E7R0FDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0dBQ0E7SUFDQTtHQUNBO0VBQ0E7O0VBR0E7RUFDQTtFQUNBOztFQUdBO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7RUFDQTs7RUFHQTtHQUNBO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7SUFDQTtHQUNBOztHQUVBO0VBQ0E7O0VBR0E7R0FDQTtHQUNBO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7SUFDQTtLQUNBO0tBQ0E7S0FDQTtLQUNBO0tBQ0E7S0FDQTtJQUNBO0lBQ0E7S0FBQTtLQUFBO0tBQUE7SUFBQTtHQUNBO0lBQ0E7S0FBQTtLQUFBO0tBQUE7S0FBQTtJQUFBO0dBQ0E7RUFDQTtFQUVBO0dBQUE7R0FBQTtFQUFBOzs7RUFJQTtHQUNBO0lBQ0E7SUFDQTtJQUNBO0tBQ0E7O0tBRUE7TUFDQTtLQUNBO0tBQ0E7SUFDQTtJQUNBO0lBQ0E7R0FDQTtFQUNBOztFQUdBO0dBQ0E7SUFDQTtLQUFBO0tBQUE7SUFBQTtHQUNBO0dBQ0E7SUFDQTtLQUFBO0tBQUE7SUFBQTtHQUNBO0dBQ0E7SUFBQTtJQUFBO0dBQUE7RUFDQTs7RUFHQTtHQUNBO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7RUFDQTs7RUFHQTtHQUNBO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7RUFDQTs7RUFHQTtHQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0dBQ0E7R0FDQTtFQUNBO0VBRUE7O0VBR0E7RUFDQTtFQUNBO0VBQ0E7RUFDQTs7RUFHQTtHQUNBO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7R0FDQTtFQUNBOzs7O0VBS0E7R0FDQTtJQUNBO0dBQ0E7R0FDQTtJQUNBOztLQUVBO0lBQ0E7O0lBRUE7R0FDQTtFQUNBOztFQUdBOztFQUVBOztFQUdBO0dBQ0E7SUFDQTtJQUNBO0dBQ0EsU0FFQTtFQUNBOztFQUdBO0dBQ0E7RUFDQTtFQUNBO0dBQ0E7RUFDQTtFQUVBO0dBQ0E7SUFDQTtJQUNBO0dBQ0E7SUFDQTtHQUNBOztHQUVBO0VBQ0E7O0VBR0E7R0FDQTtHQUNBO0lBQ0E7R0FDQTtFQUNBO0VBRUE7R0FDQTtJQUNBO0lBQ0E7R0FDQTtFQUNBOztFQUdBO0dBQ0E7R0FDQTtFQUNBOztFQUdBO0dBQ0E7R0FDQTtFQUNBOztFQUdBO0dBQ0E7RUFDQTs7RUFHQTtHQUNBO0lBQ0E7R0FDQTtFQUNBO0VBRUE7RUFDQTs7RUFHQTtHQUNBO0lBQUE7SUFBQTtJQUFBO0dBQUE7RUFDQTtFQUVBO0dBQ0E7RUFDQTtFQUVBO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7RUFDQTtFQUVBO0dBQ0E7R0FDQTtFQUNBOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztxQkE1cEJBO3FCQUNBO3FCQU1BO3FCQVdBO3FCQUVBO3FCQUVBO3FCQU1BO3FCQWtCQTtxQkF3QkE7Ozs7Q0FhQTs7c0JBS0E7OztDQWtCQTs7c0JBS0E7c0JBQ0E7Ozs7Q0F3QkE7O3NCQU9BO3NCQVNBOzs7Q0FDQTs7c0JBRUE7OztDQWdCQTs7O3NCQVVBO3NCQUNBO3NCQUNBO3NCQUNBOztzQkFHQTtzQkFDQTtzQkFJQTs7O0NBT0E7O3NCQUNBOztzQkFjQTtzQkFDQTtzQkFDQTtzQkFDQTtzQkFFQTtzQkFDQTtzQkFDQTs7Ozs7Ozs7Ozs7Ozs7Ozs7O3NCQTdOQSxvQkF1T0EsT0F2T0EsWUF1T0EsQ0F0T0Esb0JBbU9BLE9Bbk9BLFlBbU9BO0VBbE9BO0VBQ0EsYUFZQTtHQVpBO0dBQUE7R0FBQTs7MkJBV0EsQ0FWQSxhQVVBLHNCQVZBOzRCQU1BLENBTEEsYUFLQTs2QkFKQTtNQUFBO09BQUE7T0FBQTtPQUFBO09BQUE7O01BQ0E7T0FBQTtPQUFBO09BQUE7T0FBQTs7TUFBQTtNQUNBO09BQUE7T0FBQTtPQUFBO09BQUE7T0FBQTs7TUFDQTtPQUFBO09BQUE7T0FBQTs7K0JBQUE7eUJBQUE7UUFBQTs7T0FBQTs7Ozs7UUFFQSxhQUVBOzZCQURBOzhCQUFBO3dCQUFBO09BQUE7O01BQUE7Ozs7Ozs7OztFQUtBO0VBQ0Esb0JBaU5BLE9Bak5BLFlBaU5BO0dBaE5BO0dBQ0Esb0JBZ0lBLE9BaElBLFlBZ0lBO0lBL0hBO0lBQ0Esb0JBRUEsT0FGQSxZQUVBLENBREE7S0FBQTtLQUFBO0tBQUE7S0FBQTs7SUFBQTtJQUdBO0lBQ0EsYUFnQkE7S0FoQkE7S0FBQTtLQUFBOzs2QkFjQSxDQWJBLG9CQWFBLE9BYkEsWUFhQTtNQVpBO01BQ0EsYUFRQTttQkFQQTtvRUFBQTtPQUNBO09BQ0E7T0FDQTtPQUNBOzsrQkFFQTtRQUFBO1FBQUE7UUFBQTs4QkFBQTtVQUFBO1VBQUE7VUFBQTs7Ozs7Ozs7TUFFQTtPQUFBO09BQUE7T0FBQTs7K0JBQUE7eUJBQUE7UUFBQTs7T0FBQTs7O01BQ0E7T0FBQTtPQUFBO09BQUE7OytCQUFBO3lCQUFBO1FBQUE7O09BQUE7OztTQUVBO01BQUE7TUFBQTs7OztJQUdBO0lBQ0Esb0JBcUdBLE9BckdBLFlBcUdBLGdDQXBHQSxhQW1HQTtLQWxHQTtLQUNBO0tBQ0E7S0FDQTtLQUNBO0tBQ0E7S0FDQTtLQUNBO0tBQ0E7S0FDQTtLQUNBO0tBQ0E7OzZCQUdBO01BQUE7T0FBQTtPQUFBO09BQUE7T0FBQTs7TUFDQSxhQUlBO09BSkE7T0FBQTtPQUFBO09BQUE7O09BQ0EsbUJBQ0EsRUFEQSxjQUNBO1FBQUE7UUFBQTtRQUFBO1FBQUE7O09BQUE7OztNQUdBLGFBU0E7T0FUQTtPQUFBO09BQUE7O09BQ0EsbUJBTUEsRUFOQSxXQUNBLG9CQUtBLE9BTEEsWUFLQSxDQUpBO1FBQUE7UUFBQTsyQkFBQSxnQ0FDQSxhQUVBO1FBRkE7UUFBQTs7Z0NBQ0E7MEJBQUE7U0FBQTs7UUFBQTs7Ozs7TUFLQSxhQU9BO09BUEE7T0FBQTtPQUFBO09BQUE7O09BQ0EsbUJBQ0EsRUFEQSxXQUNBLHlDQUVBOztRQUZBO1FBQUE7UUFBQTs7Z0NBQ0E7MEJBQUE7U0FBQTs7UUFBQTs7NENBRUE7OztNQUdBLGFBSUE7T0FKQTtPQUFBO09BQUE7T0FBQTs7T0FDQSxtQkFDQSxFQURBLFdBQ0E7UUFBQTtRQUFBO1FBQUE7UUFBQTs7T0FBQTs7O01BR0EsYUFJQTtPQUpBO09BQUE7T0FBQTtPQUFBOztPQUNBLG1CQUNBLEVBREEsV0FDQTtRQUFBO1FBQUE7UUFBQTtRQUFBOztPQUFBOzs7TUFHQSxhQUlBO09BSkE7T0FBQTtPQUFBO09BQUE7O09BQ0EsbUJBQ0EsRUFEQSxXQUNBO1FBQUE7UUFBQTtRQUFBO1FBQUE7O09BQUE7OztNQUdBLGFBT0E7T0FQQTtPQUFBO09BQUE7T0FBQTs7T0FDQSxtQkFDQSxFQURBLFdBQ0EsOENBQ0E7UUFBQTtRQUFBOztTQUFBOzs7OzsyQkFFQTs7O3lCQUdBO09BK0JBO09BQUE7T0FBQSxZQS9CQTs2QkFBQTtTQStCQTtTQUFBO1VBL0JBO1VBQUE7VUFBQTs7O1VBQ0EsdUJBR0EsQ0FGQSxvQkFFQSxPQUZBLGFBRUE7OzZCQURBO1lBQUE7O1dBQUE7cUNBQUE7WUFBQTtZQUFBO1lBQUE7WUFBQTs7V0FBQTtXQUFBO1lBQUE7WUFBQTtZQUFBO1lBQUE7O1dBQUE7O1VBR0EsbUJBdUJBLEVBdkJBLFdBQ0Esb0JBc0JBO1dBckJBO2tDQUFBOzhCQUFBOztXQU9BO2NBRUEsYUFXQTtXQVZBO1dBQ0E7V0FDQTtXQUNBO1dBQ0E7O21DQUNBLENBQ0E7WUFFQTtZQUFBOzthQUZBOzs2QkFDQTtZQUFBOztXQUFBLEtBRUE7Ozs7Ozs7Ozs7OztNQUtBLGFBSUE7T0FKQTtPQUFBO09BQUE7O09BQ0EsbUJBQ0EsRUFEQSxXQUNBO1FBQUE7UUFBQTtRQUFBO1FBQUE7O09BQUE7Ozs7Ozs7Ozs7K0JBbkZBOztHQTBGQTtHQUNBO0lBMkVBO0lBQUE7S0EzRUE7S0FBQTs7S0FDQSxvQkFrQkEsT0FsQkEsYUFrQkE7TUFqQkEsK0RBR0EsUUFIQSxhQUdBO3VCQUZBO01BQ0E7O0tBQUE7TUFBQTtNQUFBO01BQUE7TUFBQTs7S0FBQTtNQUdBLDJDQURBLGFBTUE7O2tCQUpBO21FQUFBO01BQ0E7TUFDQTtPQUFBO09BQUE7TUFBQTtNQUNBOztLQUVBLGFBS0E7TUFKQTtNQUNBO01BQ0E7TUFDQTs7U0FHQSwrREFzREEsT0F0REEsYUFzREEsQ0FyREE7O0tBQUE7S0FBQTtvRkFDQTtLQW1EQTtLQUFBO0tBQUEsWUEvQ0E7MkJBSkEsb0JBbURBO09BbERBO09BQ0Esb0VBQ0E7T0FFQTtPQUNBOztPQUVBLG9CQStCQSxPQS9CQSxhQStCQTtRQTlCQTtTQUFBO1NBQUE7U0FBQTtTQUFBOztRQUFBO1FBQ0Esb0JBY0EsT0FkQSxhQWNBLENBYkEsb0JBRUEsT0FGQSxhQUVBLENBREE7U0FBQTtTQUFBOzRCQUFBLDBDQUVBLG9CQVNBLE9BVEEsYUFTQSxDQVJBLG9CQUdBLFFBSEEsYUFHQSxDQUZBO2lDQUFBOzs7U0FBQSxNQUNBO1NBQUE7O1FBQUEsS0FFQSxvQkFHQSxRQUhBLGFBR0EsQ0FGQTtpQ0FBQTs7O1NBQUEsTUFDQTtTQUFBOztRQUFBO1FBSUE7UUFDQSwwRUFZQSxPQVpBLGFBWUEsQ0FYQTtTQUFBO1NBQUE7U0FBQTtTQUFBOztRQUFBLEdBQ0EsYUFTQTtTQVJBO1NBQ0E7O2lDQU1BLENBSkEsb0JBSUE7VUFIQSxxRUFDQTtVQUNBO1lBQ0E7Ozs7aUNBSUE7UUFBQTtRQUFBO1FBQUE7UUFBQTs7T0FBQTtPQUNBLG9CQVNBLE9BVEEsYUFTQSxDQVJBLG9CQUdBLE9BSEEsYUFHQSxDQUZBO1FBQUE7UUFBQTtRQUFBO1FBQUE7O09BQUEsR0FDQTtRQUFBO1FBQUE7UUFBQTtRQUFBOztPQUFBLEtBRUEsb0JBR0EsT0FIQSxhQUdBLENBRkE7UUFBQTtRQUFBO1FBQUE7UUFBQTs7T0FBQSxHQUNBO1FBQUE7UUFBQTtRQUFBO1FBQUE7O09BQUE7Ozs7Ozs7Ozs7S0FTQTtFQUFBO0VBQUE7R0FBQTtHQUFBIiwibmFtZXMiOltdLCJpZ25vcmVMaXN0IjpbXSwic291cmNlcyI6WyJpbmRleC52dWUiXSwic291cmNlc0NvbnRlbnQiOlsiPHRlbXBsYXRlPlxyXG5cdDxkaXYgY2xhc3M9XCJsYXlvdXQtcGFkZGluZ1wiPlxyXG5cdFx0PGRpdiBjbGFzcz1cImxheW91dC1wYWRkaW5nLWF1dG8gbGF5b3V0LXBhZGRpbmctdmlld1wiPlxyXG5cdFx0XHQ8IS0tIDEuIOacgOS4iuaWuTog5ZGo6YCJ5oup5qGGIC0tPlxyXG5cdFx0XHQ8ZWwtcm93IGNsYXNzPVwibWwxMCBtYjhcIiBhbGlnbj1cIm1pZGRsZVwiIGp1c3RpZnk9XCJzcGFjZS1iZXR3ZWVuXCI+XHJcblx0XHRcdFx0PGVsLWZvcm0gOmlubGluZT1cInRydWVcIj5cclxuXHRcdFx0XHRcdDxlbC1mb3JtLWl0ZW0+XHJcblx0XHRcdFx0XHRcdDxlbC1idXR0b24gY2lyY2xlIGljb249XCJhcnJvdy1sZWZ0XCIgc2l6ZT1cInNtYWxsXCIgQGNsaWNrPVwicHJldldlZWtcIiAvPlxyXG5cdFx0XHRcdFx0XHQ8c3BhbiBjbGFzcz1cIndlZWstcmFuZ2VcIj57eyB3ZWVrUmFuZ2VUZXh0IH19PC9zcGFuPlxyXG5cdFx0XHRcdFx0XHQ8ZWwtYnV0dG9uIDpkaXNhYmxlZD1cImlzQ3VycmVudFdlZWtcIiBjaXJjbGUgaWNvbj1cImFycm93LXJpZ2h0XCIgc2l6ZT1cInNtYWxsXCIgQGNsaWNrPVwibmV4dFdlZWtcIiAvPlxyXG5cdFx0XHRcdFx0XHQ8ZWwtYnV0dG9uIGNsYXNzPVwibWwxMFwiIHNpemU9XCJzbWFsbFwiIEBjbGljaz1cImdvVGhpc1dlZWtcIj57eyB0KCd0aW1lc2hlZXQudGhpc1dlZWsnKSB9fTwvZWwtYnV0dG9uPlxyXG5cdFx0XHRcdFx0PC9lbC1mb3JtLWl0ZW0+XHJcblx0XHRcdFx0XHQ8ZWwtZm9ybS1pdGVtPlxyXG5cdFx0XHRcdFx0XHQ8ZWwtdGFnIHR5cGU9XCJpbmZvXCI+e3sgdCgndGltZXNoZWV0LmJhY2tmaWxsTGltaXRUaXAnLCB7IGRheXM6IGJhY2tmaWxsRGF5cyB9KSB9fTwvZWwtdGFnPlxyXG5cdFx0XHRcdFx0PC9lbC1mb3JtLWl0ZW0+XHJcblx0XHRcdFx0PC9lbC1mb3JtPlxyXG5cdFx0XHQ8L2VsLXJvdz5cclxuXHJcblx0XHRcdDwhLS0gMi4g5LiL5pa55pW05L2T6KGo5Y2VMTog5bem5YiG5pW05L2T6KGo5Y2VMu+8jOWPs+WIhuW+heehruiupOa4heWNlSAtLT5cclxuXHRcdFx0PGRpdiBjbGFzcz1cImFyZWEtbWFpblwiPlxyXG5cdFx0XHRcdDwhLS0g5bem5L6n5pW05L2T6KGo5Y2VMjog5LuO5LiK5Yiw5LiLIC0+IOe8lui+keivtOaYjuOAgeaWsOWinuaMiemSrivliLfmlrDjgIHloavmiqXooajljZUgLS0+XHJcblx0XHRcdFx0PGRpdiBjbGFzcz1cImFyZWEtbGVmdFwiPlxyXG5cdFx0XHRcdFx0PCEtLSDnvJbovpHor7TmmI4gLS0+XHJcblx0XHRcdFx0XHQ8ZGl2IGNsYXNzPVwibWI4XCI+XHJcblx0XHRcdFx0XHRcdDxlbC1hbGVydCB2LWJpbmQ9XCJmaWxsSW5zdHJ1Y3Rpb24odCgndGltZXNoZWV0LmZpbGxJbnN0cnVjdGlvbicpKVwiIC8+XHJcblx0XHRcdFx0XHQ8L2Rpdj5cclxuXHJcblx0XHRcdFx0XHQ8IS0tIOaWsOWinuaMiemSriArIOaPkOS6pOWuoeaJuSArIOWIt+aWsHRvb2xiYXIgLS0+XHJcblx0XHRcdFx0XHQ8ZWwtcm93IGNsYXNzPVwibWI4XCIgYWxpZ249XCJtaWRkbGVcIiBqdXN0aWZ5PVwic3BhY2UtYmV0d2VlblwiPlxyXG5cdFx0XHRcdFx0XHQ8ZGl2IGNsYXNzPVwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLThcIj5cclxuXHRcdFx0XHRcdFx0XHQ8IS0tIOmhueebruetm+mAiTog562b6YCJ5b2T5YmN5ZGo5Y+v5aGr5oql5Lu75YqhIC0tPlxyXG5cdFx0XHRcdFx0XHRcdDxlbC1zZWxlY3RcclxuXHRcdFx0XHRcdFx0XHRcdHYtbW9kZWw9XCJwcm9qZWN0RmlsdGVyXCJcclxuXHRcdFx0XHRcdFx0XHRcdDpwbGFjZWhvbGRlcj1cInQoJ3RpbWVzaGVldC5maWx0ZXJQcm9qZWN0VGlwJylcIlxyXG5cdFx0XHRcdFx0XHRcdFx0Y2xhc3M9XCJtbDEwIHByb2plY3QtZmlsdGVyXCJcclxuXHRcdFx0XHRcdFx0XHRcdGNsZWFyYWJsZVxyXG5cdFx0XHRcdFx0XHRcdFx0ZmlsdGVyYWJsZVxyXG5cdFx0XHRcdFx0XHRcdD5cclxuXHRcdFx0XHRcdFx0XHRcdDxlbC1vcHRpb24gOmtleT1cInAuaWRcIiA6bGFiZWw9XCJwLm5hbWVcIiA6dmFsdWU9XCJwLmlkXCIgdi1mb3I9XCJwIGluIHByb2plY3RPcHRpb25zXCIgLz5cclxuXHRcdFx0XHRcdFx0XHQ8L2VsLXNlbGVjdD5cclxuXHRcdFx0XHRcdFx0XHQ8ZWwtYnV0dG9uIHR5cGU9XCJwcmltYXJ5XCIgY2xhc3M9XCJtbDEwXCIgQGNsaWNrPVwib25BZGRUYXNrXCI+e3sgdCgndGltZXNoZWV0LmFkZFRhc2tCdG4nKSB9fTwvZWwtYnV0dG9uPlxyXG5cdFx0XHRcdFx0XHRcdDxlbC1idXR0b24gdHlwZT1cInN1Y2Nlc3NcIiA6ZGlzYWJsZWQ9XCJzZWxlY3RlZFJvd3MubGVuZ3RoID09PSAwXCIgQGNsaWNrPVwib25CYXRjaFN1Ym1pdFwiPnt7IHQoJ3RpbWVzaGVldC5iYXRjaFN1Ym1pdEJ0bicpIH19PC9lbC1idXR0b24+XHJcblx0XHRcdFx0XHRcdDwvZGl2PlxyXG5cdFx0XHRcdFx0XHQ8cmlnaHQtdG9vbGJhciBAcXVlcnlUYWJsZT1cImxvYWRBbGxcIiA6c2VhcmNoPVwiZmFsc2VcIiAvPlxyXG5cdFx0XHRcdFx0PC9lbC1yb3c+XHJcblxyXG5cdFx0XHRcdFx0PCEtLSDloavmiqXooajljZU6IOihqOWktOWbuuWumiArIOS9k+a7muWKqCArIOWQiOiuoeihjOWcqOacgOW6leerryAtLT5cclxuXHRcdFx0XHRcdDxkaXYgY2xhc3M9XCJ0YWJsZS1jb250YWluZXJcIj5cclxuXHRcdFx0XHRcdFx0PGVsLXRhYmxlXHJcblx0XHRcdFx0XHRcdFx0cmVmPVwidGFibGVSZWZcIlxyXG5cdFx0XHRcdFx0XHRcdDpkYXRhPVwidmlzaWJsZVJvd3NcIlxyXG5cdFx0XHRcdFx0XHRcdDpjZWxsLXN0eWxlPVwidGFibGVTdHlsZS5jZWxsU3R5bGVcIlxyXG5cdFx0XHRcdFx0XHRcdDpoZWFkZXItY2VsbC1zdHlsZT1cInRhYmxlU3R5bGUuaGVhZGVyQ2VsbFN0eWxlXCJcclxuXHRcdFx0XHRcdFx0XHQ6aGVpZ2h0PVwidGFibGVIZWlnaHRcIlxyXG5cdFx0XHRcdFx0XHRcdDpzcGFuLW1ldGhvZD1cInNwYW5NZXRob2RcIlxyXG5cdFx0XHRcdFx0XHRcdDpzdW1tYXJ5LW1ldGhvZD1cImdldFN1bW1hcnlcIlxyXG5cdFx0XHRcdFx0XHRcdDpzdW1tYXJ5LXNwYW4tbWV0aG9kPVwic3VtbWFyeVNwYW5NZXRob2RcIlxyXG5cdFx0XHRcdFx0XHRcdHNob3ctc3VtbWFyeVxyXG5cdFx0XHRcdFx0XHRcdEBzZWxlY3Rpb24tY2hhbmdlPVwib25TZWxlY3Rpb25DaGFuZ2VcIlxyXG5cdFx0XHRcdFx0XHRcdGJvcmRlclxyXG5cdFx0XHRcdFx0XHRcdHN0eWxlPVwid2lkdGg6IDEwMCVcIlxyXG5cdFx0XHRcdFx0XHRcdHYtbG9hZGluZz1cImxvYWRpbmdcIlxyXG5cdFx0XHRcdFx0XHQ+XHJcblx0XHRcdFx0XHRcdFx0PGVsLXRhYmxlLWNvbHVtbiB0eXBlPVwic2VsZWN0aW9uXCIgd2lkdGg9XCI1MFwiIGZpeGVkPVwibGVmdFwiIDpzZWxlY3RhYmxlPVwiaXNTZWxlY3RhYmxlXCIgLz5cclxuXHRcdFx0XHRcdFx0XHQ8ZWwtdGFibGUtY29sdW1uIGxhYmVsPVwiI1wiIHdpZHRoPVwiNDJcIiBhbGlnbj1cImNlbnRlclwiIGZpeGVkPVwibGVmdFwiPlxyXG5cdFx0XHRcdFx0XHRcdFx0PHRlbXBsYXRlICNkZWZhdWx0PVwieyAkaW5kZXggfVwiPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHQ8c3Bhbj57eyAkaW5kZXggKyAxIH19PC9zcGFuPlxyXG5cdFx0XHRcdFx0XHRcdFx0PC90ZW1wbGF0ZT5cclxuXHRcdFx0XHRcdFx0XHQ8L2VsLXRhYmxlLWNvbHVtbj5cclxuXHRcdFx0XHRcdFx0XHQ8ZWwtdGFibGUtY29sdW1uIDpsYWJlbD1cInQoJ3RpbWVzaGVldC50YXNrQ29sdW1uJylcIiBtaW4td2lkdGg9XCIxODBcIiBmaXhlZD1cImxlZnRcIj5cclxuXHRcdFx0XHRcdFx0XHRcdDx0ZW1wbGF0ZSAjZGVmYXVsdD1cInsgcm93IH1cIj5cclxuXHRcdFx0XHRcdFx0XHRcdFx0PGRpdiBjbGFzcz1cInRhc2stY2VsbFwiPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdDxkaXYgY2xhc3M9XCJ0YXNrLW5hbWVcIiA6dGl0bGU9XCJyb3cudGFza05hbWVcIj57eyByb3cudGFza05hbWUgfX08L2Rpdj5cclxuXHRcdFx0XHRcdFx0XHRcdFx0XHQ8ZWwtdGFnIDp0eXBlPVwicm93LnByb2plY3RUeXBlID09PSAnUFVCTElDJyA/ICd3YXJuaW5nJyA6ICdwcmltYXJ5J1wiIHNpemU9XCJzbWFsbFwiPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdFx0e3sgcm93LnByb2plY3ROYW1lIHx8ICctJyB9fVxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdDwvZWwtdGFnPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHQ8L2Rpdj5cclxuXHRcdFx0XHRcdFx0XHRcdDwvdGVtcGxhdGU+XHJcblx0XHRcdFx0XHRcdFx0PC9lbC10YWJsZS1jb2x1bW4+XHJcblx0XHRcdFx0XHRcdFx0PGVsLXRhYmxlLWNvbHVtbiA6bGFiZWw9XCJ0KCd0aW1lc2hlZXQuc3RhdHVzJylcIiB3aWR0aD1cIjgwXCIgYWxpZ249XCJjZW50ZXJcIiBmaXhlZD1cImxlZnRcIj5cclxuXHRcdFx0XHRcdFx0XHRcdDx0ZW1wbGF0ZSAjZGVmYXVsdD1cInsgcm93IH1cIj5cclxuXHRcdFx0XHRcdFx0XHRcdFx0PGVsLXRhZyB2LWlmPVwicm93LnN0YXR1c1wiIDp0eXBlPVwidGFza1N0YXR1c1RhZ1R5cGUocm93LnN0YXR1cylcIiBzaXplPVwic21hbGxcIiBlZmZlY3Q9XCJwbGFpblwiPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdHt7IHQoYHRpbWVzaGVldC50YXNrU3RhdHVzJHtyb3cuc3RhdHVzfWApIH19XHJcblx0XHRcdFx0XHRcdFx0XHRcdDwvZWwtdGFnPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHQ8c3BhbiB2LWVsc2UgY2xhc3M9XCJjZWxsLWVtcHR5XCI+4oCUPC9zcGFuPlxyXG5cdFx0XHRcdFx0XHRcdFx0PC90ZW1wbGF0ZT5cclxuXHRcdFx0XHRcdFx0XHQ8L2VsLXRhYmxlLWNvbHVtbj5cclxuXHRcdFx0XHRcdFx0XHQ8ZWwtdGFibGUtY29sdW1uIDpsYWJlbD1cInQoJ3RpbWVzaGVldC53b3JrSW5wdXQnKVwiIGFsaWduPVwiY2VudGVyXCIgZml4ZWQ9XCJsZWZ0XCIgd2lkdGg9XCIxMTBcIj5cclxuXHRcdFx0XHRcdFx0XHRcdDx0ZW1wbGF0ZSAjZGVmYXVsdD1cInsgcm93IH1cIj5cclxuXHRcdFx0XHRcdFx0XHRcdFx0PHNwYW4gY2xhc3M9XCJyb3ctaG91cnMtaW5wdXRcIj57eyByb3cuZmlsbGVkSG91cnMgPz8gMCB9fSAvIHt7IHJvdy5wbGFuRHVyYXRpb24gPz8gJy0nIH19PC9zcGFuPlxyXG5cdFx0XHRcdFx0XHRcdFx0PC90ZW1wbGF0ZT5cclxuXHRcdFx0XHRcdFx0XHQ8L2VsLXRhYmxlLWNvbHVtbj5cclxuXHRcdFx0XHRcdFx0XHQ8ZWwtdGFibGUtY29sdW1uIDpsYWJlbD1cInQoJ3RpbWVzaGVldC5wbGFuU3RhcnREYXRlJylcIiBhbGlnbj1cImNlbnRlclwiIGZpeGVkPVwibGVmdFwiIHdpZHRoPVwiMTEwXCI+XHJcblx0XHRcdFx0XHRcdFx0XHQ8dGVtcGxhdGUgI2RlZmF1bHQ9XCJ7IHJvdyB9XCI+XHJcblx0XHRcdFx0XHRcdFx0XHRcdDxzcGFuPnt7IHJvdy5zdGFydERhdGUgfHwgJy0nIH19PC9zcGFuPlxyXG5cdFx0XHRcdFx0XHRcdFx0PC90ZW1wbGF0ZT5cclxuXHRcdFx0XHRcdFx0XHQ8L2VsLXRhYmxlLWNvbHVtbj5cclxuXHRcdFx0XHRcdFx0XHQ8ZWwtdGFibGUtY29sdW1uIDpsYWJlbD1cInQoJ3RpbWVzaGVldC5wbGFuRW5kRGF0ZScpXCIgYWxpZ249XCJjZW50ZXJcIiBmaXhlZD1cImxlZnRcIiB3aWR0aD1cIjExMFwiPlxyXG5cdFx0XHRcdFx0XHRcdFx0PHRlbXBsYXRlICNkZWZhdWx0PVwieyByb3cgfVwiPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHQ8c3Bhbj57eyByb3cuZW5kRGF0ZSB8fCAnLScgfX08L3NwYW4+XHJcblx0XHRcdFx0XHRcdFx0XHQ8L3RlbXBsYXRlPlxyXG5cdFx0XHRcdFx0XHRcdDwvZWwtdGFibGUtY29sdW1uPlxyXG5cdFx0XHRcdFx0XHRcdDxlbC10YWJsZS1jb2x1bW4gOmxhYmVsPVwidCgndGltZXNoZWV0LmRlbGF5U3RhdHVzJylcIiBhbGlnbj1cImNlbnRlclwiIGZpeGVkPVwibGVmdFwiIHdpZHRoPVwiOTZcIj5cclxuXHRcdFx0XHRcdFx0XHRcdDx0ZW1wbGF0ZSAjZGVmYXVsdD1cInsgcm93IH1cIj5cclxuXHRcdFx0XHRcdFx0XHRcdFx0PHRlbXBsYXRlIHYtaWY9XCJyb3cuc3RhcnREYXRlIHx8IHJvdy5lbmREYXRlXCI+XHJcblx0XHRcdFx0XHRcdFx0XHRcdFx0PHNwYW4gY2xhc3M9XCJkZWxheS1saWdodFwiIDpjbGFzcz1cImlzVGFza0RlbGF5ZWQocm93KSA/ICdpcy1kZWxheWVkJyA6ICdpcy1ub3JtYWwnXCI+PC9zcGFuPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHQ8L3RlbXBsYXRlPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHQ8c3BhbiB2LWVsc2UgY2xhc3M9XCJjZWxsLWVtcHR5XCI+4oCUPC9zcGFuPlxyXG5cdFx0XHRcdFx0XHRcdFx0PC90ZW1wbGF0ZT5cclxuXHRcdFx0XHRcdFx0XHQ8L2VsLXRhYmxlLWNvbHVtbj5cclxuXHRcdFx0XHRcdFx0XHQ8ZWwtdGFibGUtY29sdW1uIDprZXk9XCJkYXlcIiBhbGlnbj1cImNlbnRlclwiIHYtZm9yPVwiKGRheSwgaWR4KSBpbiB3ZWVrRGF5c1wiIHdpZHRoPVwiODhcIj5cclxuXHRcdFx0XHRcdFx0XHRcdDx0ZW1wbGF0ZSAjaGVhZGVyPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHQ8ZGl2IGNsYXNzPVwiZGF5LWhlYWRlclwiPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdHt7IGRheVdlZWtMYWJlbChpZHgpIH19PGJyIC8+PHNwYW4gY2xhc3M9XCJkYXktZGF0ZVwiPnt7IGRheURhdGVMYWJlbChpZHgpIH19PC9zcGFuPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHQ8L2Rpdj5cclxuXHRcdFx0XHRcdFx0XHRcdDwvdGVtcGxhdGU+XHJcblx0XHRcdFx0XHRcdFx0XHQ8dGVtcGxhdGUgI2RlZmF1bHQ9XCJ7IHJvdyB9XCI+XHJcblx0XHRcdFx0XHRcdFx0XHRcdDxkaXZcclxuXHRcdFx0XHRcdFx0XHRcdFx0XHQ6Y2xhc3M9XCJbXHJcblx0XHRcdFx0XHRcdFx0XHRcdFx0XHQnZmlsbC1jZWxsJyxcclxuXHRcdFx0XHRcdFx0XHRcdFx0XHRcdHtcclxuXHRcdFx0XHRcdFx0XHRcdFx0XHRcdFx0J2ZpbGwtY2VsbC1kaXNhYmxlZCc6IGlzRGlzYWJsZWREYXkoZGF5KSB8fCByb3cudGFza0Rpc2FibGVkLFxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdFx0XHQnY2VsbC1oaWdobGlnaHQnOiBjZWxsT2Yocm93LCBpZHgpLmlkICYmIGNlbGxPZihyb3csIGlkeCkuaWQgPT09IGhvdmVyZWRSZWplY3RJZCxcclxuXHRcdFx0XHRcdFx0XHRcdFx0XHRcdH0sXHJcblx0XHRcdFx0XHRcdFx0XHRcdFx0XVwiXHJcblx0XHRcdFx0XHRcdFx0XHRcdFx0QGNsaWNrPVwib25DZWxsQ2xpY2socm93LCBpZHgpXCJcclxuXHRcdFx0XHRcdFx0XHRcdFx0PlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdDxlbC10b29sdGlwXHJcblx0XHRcdFx0XHRcdFx0XHRcdFx0XHQ6Y29udGVudD1cImNlbGxUb29sdGlwQ29udGVudChyb3csIGlkeClcIlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdFx0OmRpc2FibGVkPVwiIWNlbGxPZihyb3csIGlkeCkuaWRcIlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdFx0cGxhY2VtZW50PVwidG9wXCJcclxuXHRcdFx0XHRcdFx0XHRcdFx0XHRcdHBvcHBlci1jbGFzcz1cImNlbGwtdG9vbHRpcC1wb3BwZXJcIlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdFx0cmF3LWNvbnRlbnRcclxuXHRcdFx0XHRcdFx0XHRcdFx0XHQ+XHJcblx0XHRcdFx0XHRcdFx0XHRcdFx0XHQ8c3BhbiB2LWlmPVwiY2VsbEhvdXJzKHJvdywgaWR4KSAhPSBudWxsXCIgOmNsYXNzPVwiJ2NlbGwtc3QtJyArIGNlbGxTdGF0dXMocm93LCBpZHgpXCIgY2xhc3M9XCJjZWxsLWhvdXJzXCI+XHJcblx0XHRcdFx0XHRcdFx0XHRcdFx0XHRcdHt7IGNlbGxIb3Vycyhyb3csIGlkeCkgfX1cclxuXHRcdFx0XHRcdFx0XHRcdFx0XHRcdDwvc3Bhbj5cclxuXHRcdFx0XHRcdFx0XHRcdFx0XHRcdDxzcGFuIHYtZWxzZS1pZj1cImlzRGlzYWJsZWREYXkoZGF5KSB8fCByb3cudGFza0Rpc2FibGVkXCIgY2xhc3M9XCJjZWxsLWVtcHR5XCI+4oCUPC9zcGFuPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdDwvZWwtdG9vbHRpcD5cclxuXHRcdFx0XHRcdFx0XHRcdFx0PC9kaXY+XHJcblx0XHRcdFx0XHRcdFx0XHQ8L3RlbXBsYXRlPlxyXG5cdFx0XHRcdFx0XHRcdDwvZWwtdGFibGUtY29sdW1uPlxyXG5cdFx0XHRcdFx0XHRcdDxlbC10YWJsZS1jb2x1bW4gOmxhYmVsPVwidCgndGltZXNoZWV0LndlZWtUb3RhbExhYmVsJylcIiBhbGlnbj1cImNlbnRlclwiIHdpZHRoPVwiODBcIj5cclxuXHRcdFx0XHRcdFx0XHRcdDx0ZW1wbGF0ZSAjZGVmYXVsdD1cInsgcm93IH1cIj5cclxuXHRcdFx0XHRcdFx0XHRcdFx0PHNwYW4gY2xhc3M9XCJyb3ctdG90YWxcIj57eyByb3cudG90YWwgfX1oPC9zcGFuPlxyXG5cdFx0XHRcdFx0XHRcdFx0PC90ZW1wbGF0ZT5cclxuXHRcdFx0XHRcdFx0XHQ8L2VsLXRhYmxlLWNvbHVtbj5cclxuXHRcdFx0XHRcdFx0PC9lbC10YWJsZT5cclxuXHRcdFx0XHRcdDwvZGl2PlxyXG5cdFx0XHRcdDwvZGl2PlxyXG5cclxuXHRcdFx0XHQ8IS0tIOWPs+S+pzog5b6F56Gu6K6k5riF5Y2VICjpqbPlm57muIXljZUpIC0tPlxyXG5cdFx0XHRcdDxkaXYgOnN0eWxlPVwieyB3aWR0aDogYnJvYWRjYXN0Q29sbGFwc2VkID8gJzQ0cHgnIDogJzI0OHB4JyB9XCIgY2xhc3M9XCJhcmVhLXJpZ2h0XCI+XHJcblx0XHRcdFx0XHRcdDxkaXYgY2xhc3M9XCJyaWdodC1oZWFkZXJcIj5cclxuXHRcdFx0XHRcdFx0XHRcdDxzcGFuIHYtaWY9XCIhYnJvYWRjYXN0Q29sbGFwc2VkXCIgY2xhc3M9XCJyaWdodC10aXRsZVwiPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHR7eyB0KCd0aW1lc2hlZXQuYnJvYWRjYXN0VGl0bGUnKSB9fVxyXG5cdFx0XHRcdFx0XHRcdFx0XHQ8c3BhbiBjbGFzcz1cInJpZ2h0LXRpdGxlLWNvdW50XCI+KHt7IHZpc2libGVDb3VudCB9fSAvIHt7IHRvdGFsQ291bnQgfX0pPC9zcGFuPlxyXG5cdFx0XHRcdFx0XHRcdFx0PC9zcGFuPlxyXG5cdFx0XHRcdFx0XHRcdFx0PGVsLXN3aXRjaFxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdHYtaWY9XCIhYnJvYWRjYXN0Q29sbGFwc2VkXCJcclxuXHRcdFx0XHRcdFx0XHRcdFx0XHR2LW1vZGVsPVwic2hvd0FsbE1vZGVcIlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdHNpemU9XCJzbWFsbFwiXHJcblx0XHRcdFx0XHRcdFx0XHRcdFx0c3R5bGU9XCItLWVsLXN3aXRjaC1vbi1jb2xvcjogIzQwOWVmZjsgLS1lbC1zd2l0Y2gtb2ZmLWNvbG9yOiAjZGNkZmU2XCJcclxuXHRcdFx0XHRcdFx0XHRcdFx0XHQ6dGl0bGU9XCJzaG93QWxsTW9kZSA/IHQoJ3RpbWVzaGVldC5zaG93QWxsJykgOiB0KCd0aW1lc2hlZXQuc2hvd1BhcnRpYWwnKVwiXHJcblx0XHRcdFx0XHRcdFx0XHRcdC8+XHJcblx0XHRcdFx0XHRcdFx0XHQ8ZWwtYnV0dG9uXHJcblx0XHRcdFx0XHRcdFx0XHRcdDppY29uPVwiYnJvYWRjYXN0Q29sbGFwc2VkID8gJ2QtYXJyb3ctcmlnaHQnIDogJ2QtYXJyb3ctbGVmdCdcIlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRsaW5rXHJcblx0XHRcdFx0XHRcdFx0XHRcdHNpemU9XCJzbWFsbFwiXHJcblx0XHRcdFx0XHRcdFx0XHRcdEBjbGljaz1cImJyb2FkY2FzdENvbGxhcHNlZCA9ICFicm9hZGNhc3RDb2xsYXBzZWRcIlxyXG5cdFx0XHRcdFx0XHRcdFx0Lz5cclxuXHRcdFx0XHRcdFx0XHQ8L2Rpdj5cclxuXHRcdFx0XHRcdFx0XHQ8ZGl2IHYtaWY9XCIhYnJvYWRjYXN0Q29sbGFwc2VkXCIgY2xhc3M9XCJyaWdodC1ib2R5XCI+XHJcblx0XHRcdFx0XHRcdFx0XHQ8UGxhY2Vob2xkZXIgdi1pZj1cImZpbHRlcmVkUmVqZWN0ZWRMaXN0Lmxlbmd0aCA9PT0gMFwiIHZhcmlhbnQ9XCJjb21wYWN0XCIgOnRpdGxlPVwidCgndGltZXNoZWV0Lm5vUmVqZWN0ZWQnKVwiIC8+XHJcblx0XHRcdFx0XHRcdFx0PGRpdlxyXG5cdFx0XHRcdFx0XHRcdFx0OmtleT1cIml0ZW0uaWRcIlxyXG5cdFx0XHRcdFx0XHRcdFx0Y2xhc3M9XCJicm9hZGNhc3QtY2FyZFwiXHJcblx0XHRcdFx0XHRcdFx0XHQ6Y2xhc3M9XCJ7ICdicm9hZGNhc3QtY2FyZC1ob3Zlcic6IGhvdmVyZWRSZWplY3RJZCA9PT0gaXRlbS5pZCB9XCJcclxuXHRcdFx0XHRcdFx0XHRcdHYtZm9yPVwiaXRlbSBpbiBmaWx0ZXJlZFJlamVjdGVkTGlzdFwiXHJcblx0XHRcdFx0XHRcdFx0XHRAbW91c2VlbnRlcj1cIm9uUmVqZWN0SG92ZXIoaXRlbSlcIlxyXG5cdFx0XHRcdFx0XHRcdFx0QG1vdXNlbGVhdmU9XCJvblJlamVjdExlYXZlXCJcclxuXHRcdFx0XHRcdFx0XHQ+XHJcblx0XHRcdFx0XHRcdFx0XHQ8ZGl2IGNsYXNzPVwiYnJvYWRjYXN0LWNhcmQtaGVhZGVyXCI+XHJcblx0XHRcdFx0XHRcdFx0XHRcdDxkaXYgY2xhc3M9XCJicm9hZGNhc3QtYXZhdGFyXCI+e3sgYXZhdGFyVGV4dChpdGVtLmFwcHJvdmVyTmFtZSkgfX08L2Rpdj5cclxuXHRcdFx0XHRcdFx0XHRcdFx0PGRpdiBjbGFzcz1cImJyb2FkY2FzdC1oZWFkZXItbWFpblwiPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdDxkaXYgY2xhc3M9XCJicm9hZGNhc3QtdGl0bGUtcm93XCI+XHJcblx0XHRcdFx0XHRcdFx0XHRcdFx0XHQ8c3BhbiBjbGFzcz1cImJyb2FkY2FzdC10YXNrLW5hbWVcIiA6dGl0bGU9XCJpdGVtLnRhc2tOYW1lXCI+e3sgaXRlbS50YXNrTmFtZSB8fCAnLScgfX08L3NwYW4+XHJcblx0XHRcdFx0XHRcdFx0XHRcdFx0PC9kaXY+XHJcblx0XHRcdFx0XHRcdFx0XHRcdFx0PGRpdiBjbGFzcz1cImJyb2FkY2FzdC1tZXRhLXJvd1wiPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdFx0PHNwYW4gY2xhc3M9XCJicm9hZGNhc3QtbWV0YVwiPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdFx0XHQ8ZWwtaWNvbiA6c2l6ZT1cIjEyXCI+PFVzZXIgLz48L2VsLWljb24+XHJcblx0XHRcdFx0XHRcdFx0XHRcdFx0XHRcdHt7IGl0ZW0uYXBwcm92ZXJOYW1lIHx8ICctJyB9fVxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdFx0PC9zcGFuPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdFx0PHNwYW4gY2xhc3M9XCJicm9hZGNhc3QtbWV0YVwiPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdFx0XHQ8ZWwtaWNvbiA6c2l6ZT1cIjEyXCI+PENsb2NrIC8+PC9lbC1pY29uPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdFx0XHR7eyBmb3JtYXRSZWplY3RUaW1lKGl0ZW0uYXBwcm92ZVRpbWUpIH19XHJcblx0XHRcdFx0XHRcdFx0XHRcdFx0XHQ8L3NwYW4+XHJcblx0XHRcdFx0XHRcdFx0XHRcdFx0PC9kaXY+XHJcblx0XHRcdFx0XHRcdFx0XHRcdDwvZGl2PlxyXG5cdFx0XHRcdFx0XHRcdFx0XHQ8IS0tIOi2heWHuuWPr+Whq+aKpeaXtumZkOeahOmps+WbnuWNoeeJh+aYvuekuuKAnOW3sui/h+acn+KAneaPkOekuiArIOS6lOinkuaYn+aUtuiXj+aMiemSriAtLT5cclxuXHRcdFx0XHRcdFx0XHRcdFx0PGRpdiB2LWlmPVwiaXNPdXRzaWRlRmlsbGFibGVXaW5kb3coaXRlbSlcIiBjbGFzcz1cImJyb2FkY2FzdC1jYXJkLWFjdGlvbnNcIj5cclxuXHRcdFx0XHRcdFx0XHRcdFx0XHQ8c3BhbiBjbGFzcz1cImJyb2FkY2FzdC1leHBpcmVkXCI+e3sgdCgndGltZXNoZWV0LmV4cGlyZWQnKSB9fTwvc3Bhbj5cclxuXHRcdFx0XHRcdFx0XHRcdFx0XHQ8ZWwtdG9vbHRpcFxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdFx0OmNvbnRlbnQ9XCJpdGVtLmlzU2hvdyA9PT0gJ1knID8gdCgndGltZXNoZWV0LnN0YXJIaWRlJykgOiB0KCd0aW1lc2hlZXQuc3RhclNob3cnKVwiXHJcblx0XHRcdFx0XHRcdFx0XHRcdFx0XHRwbGFjZW1lbnQ9XCJ0b3BcIlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdD5cclxuXHRcdFx0XHRcdFx0XHRcdFx0XHRcdDxzcGFuXHJcblx0XHRcdFx0XHRcdFx0XHRcdFx0XHRcdGNsYXNzPVwiYnJvYWRjYXN0LXN0YXJcIlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdFx0XHQ6Y2xhc3M9XCJ7ICdicm9hZGNhc3Qtc3Rhci1hY3RpdmUnOiBpdGVtLmlzU2hvdyA9PT0gJ1knIH1cIlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdFx0XHRAY2xpY2suc3RvcD1cIm9uVG9nZ2xlSXNTaG93KGl0ZW0pXCJcclxuXHRcdFx0XHRcdFx0XHRcdFx0XHRcdD7imIU8L3NwYW4+XHJcblx0XHRcdFx0XHRcdFx0XHRcdFx0PC9lbC10b29sdGlwPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHQ8L2Rpdj5cclxuXHRcdFx0XHRcdFx0XHRcdDwvZGl2PlxyXG5cdFx0XHRcdFx0XHRcdFx0PGRpdiBjbGFzcz1cImJyb2FkY2FzdC1jYXJkLWRpdmlkZXJcIj48L2Rpdj5cclxuXHRcdFx0XHRcdFx0XHRcdDxkaXYgY2xhc3M9XCJicm9hZGNhc3QtY2FyZC1ib2R5XCI+XHJcblx0XHRcdFx0XHRcdFx0XHRcdDxkaXYgY2xhc3M9XCJicm9hZGNhc3QtaW5mby1yb3dcIj5cclxuXHRcdFx0XHRcdFx0XHRcdFx0XHQ8c3BhbiBjbGFzcz1cImJyb2FkY2FzdC1pbmZvLWxhYmVsXCI+e3sgdCgndGltZXNoZWV0LndvcmtEYXRlJykgfX08L3NwYW4+XHJcblx0XHRcdFx0XHRcdFx0XHRcdFx0PHNwYW4gY2xhc3M9XCJicm9hZGNhc3QtaW5mby12YWx1ZVwiPnt7IGl0ZW0ud29ya0RhdGUgfHwgJy0nIH19PC9zcGFuPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHQ8L2Rpdj5cclxuXHRcdFx0XHRcdFx0XHRcdFx0PGRpdiBjbGFzcz1cImJyb2FkY2FzdC1jb21tZW50LWJveFwiPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHRcdDxzcGFuIGNsYXNzPVwiYnJvYWRjYXN0LWNvbW1lbnQtbGFiZWxcIj57eyB0KCd0aW1lc2hlZXQub3BpbmlvbkxhYmVsJykgfX08L3NwYW4+XHJcblx0XHRcdFx0XHRcdFx0XHRcdFx0PHNwYW4gY2xhc3M9XCJicm9hZGNhc3QtY29tbWVudC10ZXh0XCI+e3sgaXRlbS5yZWplY3RDb21tZW50IHx8ICctJyB9fTwvc3Bhbj5cclxuXHRcdFx0XHRcdFx0XHRcdFx0PC9kaXY+XHJcblx0XHRcdFx0XHRcdFx0XHQ8L2Rpdj5cclxuXHRcdFx0XHRcdFx0XHQ8L2Rpdj5cclxuXHRcdFx0XHRcdFx0PC9kaXY+XHJcblx0XHRcdFx0PC9kaXY+XHJcblx0XHRcdDwvZGl2PlxyXG5cdFx0PC9kaXY+XHJcblxyXG5cdFx0PGZvcm0tZGlhbG9nIEByZWZyZXNoPVwibG9hZEFsbFwiIHJlZj1cImZvcm1EaWFsb2dSZWZcIiAvPlxyXG5cdDwvZGl2PlxyXG48L3RlbXBsYXRlPlxyXG5cclxuPHNjcmlwdCBsYW5nPVwidHNcIiBuYW1lPVwiUHJvamVjdFRpbWVzaGVldEZpbGxcIiBzZXR1cD5cclxuaW1wb3J0IHsgdGltZXNoZWV0V2Vla2x5TWF0cml4LCB0aW1lc2hlZXRSZWplY3RlZFBlbmRpbmcsIHRpbWVzaGVldFN1Ym1pdCwgdGltZXNoZWV0VG9nZ2xlSXNTaG93LCBsb2FkQmFja2ZpbGxEYXlzLCBERUZBVUxUX0JBQ0tGSUxMX0RBWVMgfSBmcm9tICcvQC9hcGkvcHJvamVjdC90aW1lc2hlZXQnO1xyXG5pbXBvcnQgeyB1c2VJMThuIH0gZnJvbSAndnVlLWkxOG4nO1xyXG5pbXBvcnQgdXNlQ29tbW9uRnVuY3Rpb24gZnJvbSAnL0AvdXRpbHMvY29tbW9uRnVuY3Rpb24nO1xyXG5pbXBvcnQgeyBDbG9jaywgVXNlciB9IGZyb20gJ0BlbGVtZW50LXBsdXMvaWNvbnMtdnVlJztcclxuaW1wb3J0IHsgRWxNZXNzYWdlIH0gZnJvbSAnZWxlbWVudC1wbHVzJztcclxuXHJcbmNvbnN0IEZvcm1EaWFsb2cgPSBkZWZpbmVBc3luY0NvbXBvbmVudCgoKSA9PiBpbXBvcnQoJy4vZm9ybS52dWUnKSk7XHJcblxyXG5jb25zdCB7IHQgfSA9IHVzZUkxOG4oKTtcclxuY29uc3QgeyBmaWxsSW5zdHJ1Y3Rpb24gfSA9IHVzZUNvbW1vbkZ1bmN0aW9uKCk7XHJcblxyXG5jb25zdCBmb3JtRGlhbG9nUmVmID0gcmVmKCk7XHJcbmNvbnN0IGxvYWRpbmcgPSByZWYoZmFsc2UpO1xyXG5jb25zdCBiYWNrZmlsbERheXMgPSByZWYoREVGQVVMVF9CQUNLRklMTF9EQVlTKTtcclxuY29uc3Qgc2VsZWN0ZWRSb3dzID0gcmVmPGFueVtdPihbXSk7XHJcblxyXG5jb25zdCB0YWJsZVN0eWxlID0ge1xyXG5cdGNlbGxTdHlsZTogKCkgPT4gKHsgcGFkZGluZzogJzRweCAwJyB9KSxcclxuXHRoZWFkZXJDZWxsU3R5bGU6ICgpID0+ICh7IHBhZGRpbmc6ICc0cHggMCcgfSksXHJcbn07XHJcblxyXG4vLyAtLS0tLS0tLS0tIOWRqOe7tOW6puefqemYtSAtLS0tLS0tLS0tXHJcbmNvbnN0IHdlZWtEYXlzID0gcmVmPHN0cmluZ1tdPihbXSk7XHJcbmNvbnN0IG1hdHJpeFJvd3MgPSByZWY8YW55W10+KFtdKTtcclxuY29uc3QgZGF5VG90YWxzID0gcmVmPG51bWJlcltdPihbXSk7XHJcbmNvbnN0IHdlZWtUb3RhbCA9IHJlZigwKTtcclxuY29uc3QgdGFibGVSZWYgPSByZWYoKTtcclxuY29uc3Qgd2luZG93SGVpZ2h0ID0gcmVmKHdpbmRvdy5pbm5lckhlaWdodCk7XHJcbmNvbnN0IHRhYmxlSGVpZ2h0ID0gY29tcHV0ZWQoKCkgPT4gTWF0aC5tYXgod2luZG93SGVpZ2h0LnZhbHVlIC0gMzAwLCA0MDApKTtcclxuXHJcbi8vIC0tLS0tLS0tLS0g6aG555uu562b6YCJIC0tLS0tLS0tLS1cclxuY29uc3QgcHJvamVjdEZpbHRlciA9IHJlZignJyk7XHJcbi8vIOmhueebruS4i+aLiemAiemhuTog5LuO5b2T5YmN5ZGo55+p6Zi16KGM5o+Q5Y+W5Y676YeNXHJcbmNvbnN0IHByb2plY3RPcHRpb25zID0gY29tcHV0ZWQoKCkgPT4ge1xyXG5cdGNvbnN0IG1hcCA9IG5ldyBNYXA8c3RyaW5nLCBhbnk+KCk7XHJcblx0bWF0cml4Um93cy52YWx1ZS5mb3JFYWNoKChyb3c6IGFueSkgPT4ge1xyXG5cdFx0aWYgKHJvdy5wcm9qZWN0SWQgIT0gbnVsbCkge1xyXG5cdFx0XHRtYXAuc2V0KFN0cmluZyhyb3cucHJvamVjdElkKSwgeyBpZDogcm93LnByb2plY3RJZCwgbmFtZTogcm93LnByb2plY3ROYW1lIHx8ICctJyB9KTtcclxuXHRcdH1cclxuXHR9KTtcclxuXHRyZXR1cm4gQXJyYXkuZnJvbShtYXAudmFsdWVzKCkpO1xyXG59KTtcclxuLy8g562b6YCJ5ZCO55qE5Lu75Yqh6KGMICjmnKrpgInmi6npobnnm67ml7blsZXnpLrlhajpg6gpXHJcbmNvbnN0IHZpc2libGVSb3dzID0gY29tcHV0ZWQoKCkgPT4ge1xyXG5cdGlmICghcHJvamVjdEZpbHRlci52YWx1ZSkgcmV0dXJuIG1hdHJpeFJvd3MudmFsdWU7XHJcblx0cmV0dXJuIG1hdHJpeFJvd3MudmFsdWUuZmlsdGVyKChyb3c6IGFueSkgPT4gU3RyaW5nKHJvdy5wcm9qZWN0SWQpID09PSBTdHJpbmcocHJvamVjdEZpbHRlci52YWx1ZSkpO1xyXG59KTtcclxuLy8g5ZCI6K6h6KGM6ZqP562b6YCJ6IGU5YqoOiDku4Xnu5/orqHlj6/op4HooYznmoTml6XlkIjorqEv5ZGo5ZCI6K6hICgyNOWwj+aXtuaXpeS4iumZkOagoemqjOS7jeeUqOWQjuerr+WFqOmHj+aXpeWQiOiuoSlcclxuY29uc3QgZmlsdGVyZWREYXlUb3RhbHMgPSBjb21wdXRlZCgoKSA9PiB7XHJcblx0Y29uc3QgdG90YWxzOiBudW1iZXJbXSA9IHdlZWtEYXlzLnZhbHVlLm1hcCgoKSA9PiAwKTtcclxuXHR2aXNpYmxlUm93cy52YWx1ZS5mb3JFYWNoKChyb3c6IGFueSkgPT4ge1xyXG5cdFx0KHJvdy5jZWxscyB8fCBbXSkuZm9yRWFjaCgoYzogYW55LCBpZHg6IG51bWJlcikgPT4ge1xyXG5cdFx0XHR0b3RhbHNbaWR4XSArPSBOdW1iZXIoYz8uaG91cnMgfHwgMCk7XHJcblx0XHR9KTtcclxuXHR9KTtcclxuXHRyZXR1cm4gdG90YWxzO1xyXG59KTtcclxuY29uc3QgZmlsdGVyZWRXZWVrVG90YWwgPSBjb21wdXRlZCgoKSA9PiBmaWx0ZXJlZERheVRvdGFscy52YWx1ZS5yZWR1Y2UoKGE6IG51bWJlciwgYjogbnVtYmVyKSA9PiBhICsgYiwgMCkpO1xyXG5cclxuY29uc3QgZm10RGF0ZSA9IChkOiBEYXRlKSA9PiBgJHtkLmdldEZ1bGxZZWFyKCl9LSR7U3RyaW5nKGQuZ2V0TW9udGgoKSArIDEpLnBhZFN0YXJ0KDIsICcwJyl9LSR7U3RyaW5nKGQuZ2V0RGF0ZSgpKS5wYWRTdGFydCgyLCAnMCcpfWA7XHJcblxyXG4vLyDlvZPliY3lkajotbflp4sgKOWRqOS4gClcclxuY29uc3QgY3VycmVudFdlZWtTdGFydCA9IGNvbXB1dGVkKCgpID0+IHtcclxuXHRjb25zdCBub3cgPSBuZXcgRGF0ZSgpO1xyXG5cdGNvbnN0IGRheSA9IG5vdy5nZXREYXkoKSA9PT0gMCA/IDcgOiBub3cuZ2V0RGF5KCk7XHJcblx0Y29uc3QgbW9uZGF5ID0gbmV3IERhdGUobm93KTtcclxuXHRtb25kYXkuc2V0RGF0ZShub3cuZ2V0RGF0ZSgpIC0gKGRheSAtIDEpKTtcclxuXHRyZXR1cm4gZm10RGF0ZShtb25kYXkpO1xyXG59KTtcclxuXHJcbmNvbnN0IHdlZWtTdGFydCA9IHJlZihjdXJyZW50V2Vla1N0YXJ0LnZhbHVlKTtcclxuXHJcbmNvbnN0IGlzQ3VycmVudFdlZWsgPSBjb21wdXRlZCgoKSA9PiB3ZWVrU3RhcnQudmFsdWUgPj0gY3VycmVudFdlZWtTdGFydC52YWx1ZSk7XHJcblxyXG5jb25zdCB3ZWVrUmFuZ2VUZXh0ID0gY29tcHV0ZWQoKCkgPT4ge1xyXG5cdGNvbnN0IGZpcnN0ID0gbmV3IERhdGUod2Vla1N0YXJ0LnZhbHVlKTtcclxuXHRjb25zdCBsYXN0ID0gbmV3IERhdGUoZmlyc3QpO1xyXG5cdGxhc3Quc2V0RGF0ZShmaXJzdC5nZXREYXRlKCkgKyA2KTtcclxuXHRjb25zdCBmbXQgPSAoZDogRGF0ZSkgPT4gYCR7ZC5nZXRNb250aCgpICsgMX3mnIgke2QuZ2V0RGF0ZSgpfeaXpWA7XHJcblx0cmV0dXJuIGAke2ZtdChmaXJzdCl9IC0gJHtmbXQobGFzdCl9YDtcclxufSk7XHJcblxyXG4vLyDlkajooajlpLQ6IOWRqHgg5ZKMIOaXpeacnyDliIbooYzlsZXnpLpcclxuY29uc3Qgd2Vla0RheU5hbWVzID0gWycnLCAn5LiAJywgJ+S6jCcsICfkuIknLCAn5ZubJywgJ+S6lCcsICflha0nLCAn5pelJ107XHJcbmNvbnN0IGRheVdlZWtMYWJlbCA9IChpZHg6IG51bWJlcikgPT4gYOWRqCR7d2Vla0RheU5hbWVzW2lkeCArIDFdfWA7XHJcbmNvbnN0IGRheURhdGVMYWJlbCA9IChpZHg6IG51bWJlcikgPT4ge1xyXG5cdGNvbnN0IGRheSA9IG5ldyBEYXRlKHdlZWtEYXlzLnZhbHVlW2lkeF0gfHwgd2Vla1N0YXJ0LnZhbHVlKTtcclxuXHRyZXR1cm4gYCR7ZGF5LmdldE1vbnRoKCkgKyAxfS8ke2RheS5nZXREYXRlKCl9YDtcclxufTtcclxuXHJcbmNvbnN0IHByZXZXZWVrID0gKCkgPT4ge1xyXG5cdGNvbnN0IGQgPSBuZXcgRGF0ZSh3ZWVrU3RhcnQudmFsdWUpO1xyXG5cdGQuc2V0RGF0ZShkLmdldERhdGUoKSAtIDcpO1xyXG5cdHdlZWtTdGFydC52YWx1ZSA9IGZtdERhdGUoZCk7XHJcblx0bG9hZE1hdHJpeCgpO1xyXG59O1xyXG5cclxuY29uc3QgbmV4dFdlZWsgPSAoKSA9PiB7XHJcblx0aWYgKGlzQ3VycmVudFdlZWsudmFsdWUpIHJldHVybjtcclxuXHRjb25zdCBkID0gbmV3IERhdGUod2Vla1N0YXJ0LnZhbHVlKTtcclxuXHRkLnNldERhdGUoZC5nZXREYXRlKCkgKyA3KTtcclxuXHR3ZWVrU3RhcnQudmFsdWUgPSBmbXREYXRlKGQpO1xyXG5cdGxvYWRNYXRyaXgoKTtcclxufTtcclxuXHJcbmNvbnN0IGdvVGhpc1dlZWsgPSAoKSA9PiB7XHJcblx0d2Vla1N0YXJ0LnZhbHVlID0gY3VycmVudFdlZWtTdGFydC52YWx1ZTtcclxuXHRsb2FkTWF0cml4KCk7XHJcbn07XHJcblxyXG4vLyDliKTmlq3ml6XmnJ/mmK/lkKblnKjlj6/loavmiqXnqpflj6PlhoVcclxuY29uc3QgaXNEaXNhYmxlZERheSA9IChkYXk6IHN0cmluZykgPT4ge1xyXG5cdGlmICghZGF5IHx8ICFiYWNrZmlsbERheXMudmFsdWUpIHJldHVybiB0cnVlO1xyXG5cdGNvbnN0IHRvZGF5ID0gbmV3IERhdGUoKTtcclxuXHR0b2RheS5zZXRIb3VycygyMywgNTksIDU5LCA5OTkpO1xyXG5cdGNvbnN0IGRhdGUgPSBuZXcgRGF0ZShkYXkpO1xyXG5cdGNvbnN0IG1pbiA9IG5ldyBEYXRlKCk7XHJcblx0bWluLnNldERhdGUobWluLmdldERhdGUoKSAtIChiYWNrZmlsbERheXMudmFsdWUgLSAxKSk7XHJcblx0bWluLnNldEhvdXJzKDAsIDAsIDAsIDApO1xyXG5cdHJldHVybiBkYXRlIDwgbWluIHx8IGRhdGUgPiB0b2RheTtcclxufTtcclxuXHJcbi8vIOaWsOWinuS7u+WKoVxyXG5jb25zdCBvbkFkZFRhc2sgPSAoKSA9PiB7XHJcblx0Zm9ybURpYWxvZ1JlZi52YWx1ZT8ub3BlbkRpYWxvZyhudWxsLCB7fSk7XHJcbn07XHJcblxyXG4vLyDpgInkuK3ooYzlj5jljJZcclxuY29uc3Qgb25TZWxlY3Rpb25DaGFuZ2UgPSAocm93czogYW55W10pID0+IHtcclxuXHRzZWxlY3RlZFJvd3MudmFsdWUgPSByb3dzO1xyXG59O1xyXG5cclxuLy8g5om56YeP5o+Q5Lqk5a6h5om5XHJcbmNvbnN0IG9uQmF0Y2hTdWJtaXQgPSBhc3luYyAoKSA9PiB7XHJcblx0Y29uc3QgaWRzID0gc2VsZWN0ZWRSb3dzLnZhbHVlLmZsYXRNYXAoKHJvdykgPT5cclxuXHRcdChyb3cuY2VsbHMgfHwgW10pXHJcblx0XHRcdC5maWx0ZXIoKGM6IGFueSwgaWR4OiBudW1iZXIpID0+IHtcclxuXHRcdFx0XHRpZiAoIWM/LmlkKSByZXR1cm4gZmFsc2U7XHJcblx0XHRcdFx0Y29uc3QgZGF5ID0gd2Vla0RheXMudmFsdWVbaWR4XTtcclxuXHRcdFx0XHQvLyDotoXlh7rlj6/loavmiqXml7bpl7TojIPlm7TnmoTkuI3mj5DkuqRcclxuXHRcdFx0XHRyZXR1cm4gIWlzRGlzYWJsZWREYXkoZGF5KTtcclxuXHRcdFx0fSlcclxuXHRcdFx0Lm1hcCgoYzogYW55KSA9PiBjLmlkKVxyXG5cdCk7XHJcblx0aWYgKGlkcy5sZW5ndGggPT09IDApIHtcclxuXHRcdEVsTWVzc2FnZS53YXJuaW5nKHQoJ3RpbWVzaGVldC5ub1ZhbGlkUmVjb3JkcycpKTtcclxuXHRcdHJldHVybjtcclxuXHR9XHJcblx0Y29uc3QgdG90YWxTZWxlY3RlZCA9IHNlbGVjdGVkUm93cy52YWx1ZS5mbGF0TWFwKChyb3cpID0+IChyb3cuY2VsbHMgfHwgW10pLmZpbHRlcigoYzogYW55KSA9PiBjPy5pZCkubGVuZ3RoKTtcclxuXHRpZiAoaWRzLmxlbmd0aCA8IHRvdGFsU2VsZWN0ZWRbMF0pIHtcclxuXHRcdEVsTWVzc2FnZS53YXJuaW5nKHQoJ3RpbWVzaGVldC5vbmx5U3VibWl0RmlsbGFibGUnKSk7XHJcblx0fVxyXG5cdHRyeSB7XHJcblx0XHRhd2FpdCB0aW1lc2hlZXRTdWJtaXQoeyB0aW1lc2hlZXRJZHM6IGlkcyB9KTtcclxuXHRcdEVsTWVzc2FnZS5zdWNjZXNzKHQoJ3RpbWVzaGVldC5zdWJtaXRTdWNjZXNzJykpO1xyXG5cdFx0c2VsZWN0ZWRSb3dzLnZhbHVlID0gW107XHJcblx0XHRhd2FpdCBsb2FkTWF0cml4KCk7XHJcblx0fSBjYXRjaCB7XHJcblx0XHQvLyDplJnor6/nlLHlhajlsYDmi6bmiKrlpITnkIZcclxuXHR9XHJcbn07XHJcblxyXG5jb25zdCBsb2FkTWF0cml4ID0gYXN5bmMgKCkgPT4ge1xyXG5cdGxvYWRpbmcudmFsdWUgPSB0cnVlO1xyXG5cdHRyeSB7XHJcblx0XHRjb25zdCB7IGRhdGEgfSA9IGF3YWl0IHRpbWVzaGVldFdlZWtseU1hdHJpeCh7IHdlZWtTdGFydDogd2Vla1N0YXJ0LnZhbHVlIH0pO1xyXG5cdFx0d2Vla0RheXMudmFsdWUgPSBkYXRhPy5kYXlzIHx8IFtdO1xyXG5cdFx0Y29uc3Qgcm93cyA9IGRhdGE/LnJvd3MgfHwgW107XHJcblx0XHRkYXlUb3RhbHMudmFsdWUgPSAoZGF0YT8uZGF5VG90YWxzIHx8IFtdKS5tYXAoKHY6IGFueSkgPT4gTnVtYmVyKHYgfHwgMCkpO1xyXG5cdFx0d2Vla1RvdGFsLnZhbHVlID0gTnVtYmVyKGRhdGE/LndlZWtUb3RhbCB8fCAwKTtcclxuXHRcdG1hdHJpeFJvd3MudmFsdWUgPSByb3dzO1xyXG5cdFx0Ly8g5omA6YCJ6aG555uu5pys5ZGo5peg5Lu75Yqh6KGM5pe26Ieq5Yqo5riF56m6562b6YCJXHJcblx0XHRpZiAocHJvamVjdEZpbHRlci52YWx1ZSAmJiAhcHJvamVjdE9wdGlvbnMudmFsdWUuc29tZSgocDogYW55KSA9PiBTdHJpbmcocC5pZCkgPT09IFN0cmluZyhwcm9qZWN0RmlsdGVyLnZhbHVlKSkpIHtcclxuXHRcdFx0cHJvamVjdEZpbHRlci52YWx1ZSA9ICcnO1xyXG5cdFx0fVxyXG5cdH0gY2F0Y2gge1xyXG5cdFx0d2Vla0RheXMudmFsdWUgPSBbXTtcclxuXHRcdG1hdHJpeFJvd3MudmFsdWUgPSBbXTtcclxuXHRcdGRheVRvdGFscy52YWx1ZSA9IFtdO1xyXG5cdFx0d2Vla1RvdGFsLnZhbHVlID0gMDtcclxuXHR9IGZpbmFsbHkge1xyXG5cdFx0bG9hZGluZy52YWx1ZSA9IGZhbHNlO1xyXG5cdH1cclxufTtcclxuXHJcbi8vIOWNleWFg+agvOWPluWAvFxyXG5jb25zdCBjZWxsT2YgPSAocm93OiBhbnksIGlkeDogbnVtYmVyKSA9PiByb3cuY2VsbHM/LltpZHhdIHx8IHt9O1xyXG5jb25zdCBjZWxsSG91cnMgPSAocm93OiBhbnksIGlkeDogbnVtYmVyKSA9PiBjZWxsT2Yocm93LCBpZHgpLmhvdXJzO1xyXG5jb25zdCBjZWxsU3RhdHVzID0gKHJvdzogYW55LCBpZHg6IG51bWJlcikgPT4gY2VsbE9mKHJvdywgaWR4KS5zdGF0dXMgfHwgJ05PTkUnO1xyXG5cclxuLy8g5a6h5om554q25oCB5pig5bCEXHJcbmNvbnN0IHRpbWVzaGVldFN0YXR1c0xhYmVsTWFwOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xyXG5cdERSQUZUOiAndGltZXNoZWV0LmRyYWZ0JyxcclxuXHRSRUpFQ1RFRDogJ3RpbWVzaGVldC5yZWplY3RlZCcsXHJcblx0U1VCTUlUVEVEOiAndGltZXNoZWV0LnN1Ym1pdHRlZCcsXHJcblx0QVBQUk9WRUQ6ICd0aW1lc2hlZXQuYXBwcm92ZWQnLFxyXG59O1xyXG5cclxuLy8gaG92ZXIgdG9vbHRpcCDlhoXlrrk6IOWbuuWumuWtl+auteWIhuihjOWxleekulxyXG5jb25zdCBjZWxsVG9vbHRpcENvbnRlbnQgPSAocm93OiBhbnksIGlkeDogbnVtYmVyKSA9PiB7XHJcblx0Y29uc3QgY2VsbCA9IGNlbGxPZihyb3csIGlkeCk7XHJcblx0aWYgKCFjZWxsLmlkKSByZXR1cm4gJyc7XHJcblx0Y29uc3QgcGFydHM6IHN0cmluZ1tdID0gW107XHJcblx0cGFydHMucHVzaChgJHt0KCd0aW1lc2hlZXQud29ya0hvdXJzJyl9OiAke2NlbGwuaG91cnMgPz8gMH1oYCk7XHJcblx0Y29uc3Qgc3QgPSBjZWxsLnN0YXR1cztcclxuXHRjb25zdCBzdExhYmVsID0gc3QgPyB0KHRpbWVzaGVldFN0YXR1c0xhYmVsTWFwW3N0XSB8fCBzdCkgOiAnLSc7XHJcblx0cGFydHMucHVzaChgJHt0KCd0aW1lc2hlZXQuc3RhdHVzJyl9OiAke3N0TGFiZWx9YCk7XHJcblx0aWYgKGNlbGwuZGVzYykge1xyXG5cdFx0cGFydHMucHVzaChgJHt0KCd0aW1lc2hlZXQud29ya0Rlc2MnKX06ICR7Y2VsbC5kZXNjfWApO1xyXG5cdH1cclxuXHQvLyDkvb/nlKggPGVtPiDljIXoo7nlrZfmrrXlkI3vvIzlupTnlKggdG9vbHRpcCDkuLvpopjoibLpq5jkuq5cclxuXHRyZXR1cm4gcGFydHMubWFwKChsaW5lKSA9PiBsaW5lLnJlcGxhY2UoL14oW146XSspOi8sICc8ZW0+JDE8L2VtPjonKSkuam9pbignXFxuJyk7XHJcbn07XHJcblxyXG4vLyDngrnlh7vljZXlhYPmoLzmiZPlvIDloavmiqXlvLnnqpdcclxuY29uc3Qgb25DZWxsQ2xpY2sgPSAocm93OiBhbnksIGlkeDogbnVtYmVyKSA9PiB7XHJcblx0aWYgKHJvdy5faXNTdW1tYXJ5IHx8IHJvdy50YXNrRGlzYWJsZWQpIHJldHVybjtcclxuXHRjb25zdCBkYXkgPSB3ZWVrRGF5cy52YWx1ZVtpZHhdO1xyXG5cdGlmIChpc0Rpc2FibGVkRGF5KGRheSkpIHJldHVybjtcclxuXHRjb25zdCBjZWxsID0gY2VsbE9mKHJvdywgaWR4KTtcclxuXHRjb25zdCBkYXlUb3RhbCA9IGRheVRvdGFscy52YWx1ZVtpZHhdID8/IDA7XHJcblx0aWYgKGNlbGwuaWQpIHtcclxuXHRcdGNvbnN0IHJlY29yZCA9IHtcclxuXHRcdFx0aWQ6IGNlbGwuaWQsXHJcblx0XHRcdHdvcmtEYXRlOiBkYXksXHJcblx0XHRcdHdvcmtIb3VyczogY2VsbC5ob3VycyxcclxuXHRcdFx0d29ya0Rlc2M6IGNlbGwuZGVzYyxcclxuXHRcdFx0Y29uZmlybUZsYWc6IGNlbGwuY29uZmlybUZsYWcsXHJcblx0XHRcdHN0YXR1czogY2VsbC5zdGF0dXMsXHJcblx0XHR9O1xyXG5cdFx0Zm9ybURpYWxvZ1JlZi52YWx1ZT8ub3BlbkRpYWxvZyhyZWNvcmQsIHsgd29ya0RhdGU6IGRheSwgd2JzVGFza0lkOiByb3cudGFza0lkLCBkYXlUb3RhbCB9KTtcclxuXHR9IGVsc2Uge1xyXG5cdFx0Zm9ybURpYWxvZ1JlZi52YWx1ZT8ub3BlbkRpYWxvZyhudWxsLCB7IHdvcmtEYXRlOiBkYXksIHdic1Rhc2tJZDogcm93LnRhc2tJZCwgZGlzYWJsZVRhc2tTZWxlY3Q6IHRydWUsIGRheVRvdGFsIH0pO1xyXG5cdH1cclxufTtcclxuXHJcbmNvbnN0IHNwYW5NZXRob2QgPSAoKSA9PiAoeyByb3dzcGFuOiAxLCBjb2xzcGFuOiAxIH0pO1xyXG5cclxuLy8g5ZCI6K6h6KGM5YaF5a6577yaY2hlY2tib3gg5YiX56m644CB56ysMeWIl+aYvuekuuKAnOaXpeWQiOiuoeKAneOAgeWJjTPliJflkIjlubbjgIHlkI7pnaLkuLrml6XlkIjorqHlgLzlkozlkajlkIjorqHlgLxcclxuLy8g5Zu65a6a5YiX6aG65bqPOiAwIGNoZWNrYm94IC8gMSAjIC8gMiDku7vliqEgLyAzIOeKtuaAgSAvIDQg5bel5pe25oqV5YWlIC8gNSDorqHliJLlvIDlp4sgLyA2IOiuoeWIkue7k+adnyAvIDcg5bu25pyf54q25oCBIC8gOH4xNCDlkajkuIB+5ZGo5pelIC8gMTUg5ZGo5ZCI6K6hXHJcbmNvbnN0IGdldFN1bW1hcnkgPSAocGFyYW06IHsgY29sdW1uczogYW55W10gfSkgPT4ge1xyXG5cdHJldHVybiBwYXJhbS5jb2x1bW5zLm1hcCgoY29sdW1uLCBpbmRleCkgPT4ge1xyXG5cdFx0aWYgKGluZGV4IDw9IDEgfHwgKGluZGV4ID49IDMgJiYgaW5kZXggPD0gNykpIHJldHVybiAnJztcclxuXHRcdGlmIChpbmRleCA9PT0gMikgcmV0dXJuIHQoJ3RpbWVzaGVldC5kYXlUb3RhbCcpO1xyXG5cdFx0aWYgKGluZGV4ID49IDggJiYgaW5kZXggPD0gMTQpIHtcclxuXHRcdFx0Y29uc3QgdmFsID0gZmlsdGVyZWREYXlUb3RhbHMudmFsdWVbaW5kZXggLSA4XSA/PyAwO1xyXG5cdFx0XHQvLyDotoXov4cxNuWwj+aXtuagh+apmeiJsuitpuWRilxyXG5cdFx0XHRpZiAodmFsID4gMTYpIHtcclxuXHRcdFx0XHRyZXR1cm4gaCgnc3BhbicsIHsgY2xhc3M6ICdzdW1tYXJ5LXdhcm5pbmcnIH0sIGAke3ZhbH1gKTtcclxuXHRcdFx0fVxyXG5cdFx0XHRyZXR1cm4gdmFsO1xyXG5cdFx0fVxyXG5cdFx0aWYgKGluZGV4ID09PSAxNSkgcmV0dXJuIGAke2ZpbHRlcmVkV2Vla1RvdGFsLnZhbHVlfWhgO1xyXG5cdFx0cmV0dXJuICcnO1xyXG5cdH0pO1xyXG59O1xyXG5cclxuLy8g5ZCI6K6h6KGMOiDlkIjlubbnrKwxfjPliJfvvIgjICsg5Lu75YqhICsg54q25oCB77yJ77yM56ysMOWIl++8iGNoZWNrYm9477yJ5Y2V54us56m65Y2V5YWD5qC8XHJcbmNvbnN0IHN1bW1hcnlTcGFuTWV0aG9kID0gKHsgY29sdW1uSW5kZXggfTogeyBjb2x1bW5JbmRleDogbnVtYmVyIH0pID0+IHtcclxuXHRpZiAoY29sdW1uSW5kZXggPT09IDEpIHtcclxuXHRcdHJldHVybiB7IHJvd3NwYW46IDEsIGNvbHNwYW46IDMgfTtcclxuXHR9XHJcblx0aWYgKGNvbHVtbkluZGV4ID49IDIgJiYgY29sdW1uSW5kZXggPD0gMykge1xyXG5cdFx0cmV0dXJuIHsgcm93c3BhbjogMCwgY29sc3BhbjogMCB9O1xyXG5cdH1cclxuXHRyZXR1cm4geyByb3dzcGFuOiAxLCBjb2xzcGFuOiAxIH07XHJcbn07XHJcblxyXG4vLyDml6XmnJ/lvZLkuIDljJbkuLrlvZPlpKnpm7bngrkgKOWFvOWuuSBZWVlZLU1NLUREIC8gWVlZWS1NTS1ERCBISDptbTpzcyDnrYnmoLzlvI8pXHJcbmNvbnN0IHRvRGF5U3RhcnQgPSAodmFsOiBhbnkpOiBEYXRlIHwgbnVsbCA9PiB7XHJcblx0aWYgKCF2YWwpIHJldHVybiBudWxsO1xyXG5cdGNvbnN0IGQgPSBuZXcgRGF0ZShTdHJpbmcodmFsKS5yZXBsYWNlKC8tL2csICcvJykucmVwbGFjZSgvVC4qJC8sICcnKS5zbGljZSgwLCAxMCkpO1xyXG5cdGlmIChpc05hTihkLmdldFRpbWUoKSkpIHJldHVybiBudWxsO1xyXG5cdGQuc2V0SG91cnMoMCwgMCwgMCwgMCk7XHJcblx0cmV0dXJuIGQ7XHJcbn07XHJcblxyXG4vLyDku4XlvZPku4rlpKkgPiDorqHliJLnu5PmnZ/ml7bpl7Top4bkuLrotoXmnJ/lu7bmnJ8gKOe6oueBryksIOWFtuS9meS4uuato+W4uCAo57u/54GvKVxyXG5jb25zdCBpc1Rhc2tEZWxheWVkID0gKHJvdzogYW55KSA9PiB7XHJcblx0Y29uc3QgZW5kID0gdG9EYXlTdGFydChyb3cuZW5kRGF0ZSk7XHJcblx0aWYgKCFlbmQpIHJldHVybiBmYWxzZTtcclxuXHRjb25zdCB0b2RheSA9IG5ldyBEYXRlKCk7XHJcblx0dG9kYXkuc2V0SG91cnMoMCwgMCwgMCwgMCk7XHJcblx0cmV0dXJuIHRvZGF5LmdldFRpbWUoKSA+IGVuZC5nZXRUaW1lKCk7XHJcbn07XHJcblxyXG4vLyDku7vliqHnirbmgIHmmKDlsIQgZWwtdGFnIHR5cGVcclxuY29uc3QgdGFza1N0YXR1c1RhZ1R5cGUgPSAoc3RhdHVzOiBzdHJpbmcpID0+IHtcclxuXHRjb25zdCBtYXA6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XHJcblx0XHRVTlJFTEVBU0VEOiAnaW5mbycsXHJcblx0XHROT1RfU1RBUlRFRDogJ3ByaW1hcnknLFxyXG5cdFx0SU5fUFJPR1JFU1M6ICdwcmltYXJ5JyxcclxuXHRcdFBBVVNFRDogJ2RhbmdlcicsXHJcblx0XHRQRU5ESU5HX1JFVklFVzogJ3dhcm5pbmcnLFxyXG5cdFx0Q0xPU0VEOiAnc3VjY2VzcycsXHJcblx0fTtcclxuXHRyZXR1cm4gbWFwW3N0YXR1c10gfHwgJ3ByaW1hcnknO1xyXG59O1xyXG5cclxuY29uc3QgaXNTZWxlY3RhYmxlID0gKCkgPT4gdHJ1ZTtcclxuXHJcbi8vIC0tLS0tLS0tLS0g6amz5Zue5riF5Y2V5qCPIC0tLS0tLS0tLS1cclxuY29uc3QgYnJvYWRjYXN0Q29sbGFwc2VkID0gcmVmKGZhbHNlKTtcclxuY29uc3Qgc2hvd0FsbE1vZGUgPSByZWYoZmFsc2UpO1xyXG5jb25zdCByZWplY3RlZExpc3QgPSByZWY8YW55W10+KFtdKTtcclxuY29uc3QgaG92ZXJlZFJlamVjdElkID0gcmVmPG51bWJlciB8IG51bGw+KG51bGwpO1xyXG5sZXQgcmVmcmVzaFRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcclxuXHJcbi8vIOWIpOaWremps+WbnuiusOW9leaYr+WQpui2heWHuuWPr+Whq+aKpeaXtumZkFxyXG5jb25zdCBpc091dHNpZGVGaWxsYWJsZVdpbmRvdyA9IChpdGVtOiBhbnkpID0+IHtcclxuXHRjb25zdCBkYXkgPSBpdGVtLndvcmtEYXRlO1xyXG5cdGlmICghZGF5KSByZXR1cm4gdHJ1ZTtcclxuXHRjb25zdCBkYXRlID0gbmV3IERhdGUoZGF5KTtcclxuXHRjb25zdCB0b2RheSA9IG5ldyBEYXRlKCk7XHJcblx0dG9kYXkuc2V0SG91cnMoMjMsIDU5LCA1OSwgOTk5KTtcclxuXHRjb25zdCBtaW4gPSBuZXcgRGF0ZSgpO1xyXG5cdG1pbi5zZXREYXRlKG1pbi5nZXREYXRlKCkgLSAoYmFja2ZpbGxEYXlzLnZhbHVlIC0gMSkpO1xyXG5cdG1pbi5zZXRIb3VycygwLCAwLCAwLCAwKTtcclxuXHRyZXR1cm4gZGF0ZSA8IG1pbiB8fCBkYXRlID4gdG9kYXk7XHJcbn07XHJcblxyXG4vLyDlt7Lov4fmu6TnmoTpqbPlm57muIXljZVcclxuLy8gLSDlhajmmL7npLrmqKHlvI/vvJrmmL7npLrmiYDmnInlvoXnoa7orqRcclxuLy8gLSDmmL7npLrpg6jliIbmqKHlvI/vvJrloavlhpnml7bpl7TojIPlm7TlhoXnmoTpu5jorqTlsZXnpLrvvIzkupTop5LmmJ/pgInkuK3nmoTlsZXnpLrvvIzmnKrpgInkuK3nmoTpmpDol49cclxuY29uc3QgZmlsdGVyZWRSZWplY3RlZExpc3QgPSBjb21wdXRlZCgoKSA9PiB7XHJcblx0aWYgKHNob3dBbGxNb2RlLnZhbHVlKSB7XHJcblx0XHRyZXR1cm4gcmVqZWN0ZWRMaXN0LnZhbHVlO1xyXG5cdH1cclxuXHRyZXR1cm4gcmVqZWN0ZWRMaXN0LnZhbHVlLmZpbHRlcigoaXRlbTogYW55KSA9PiB7XHJcblx0XHRpZiAoaXNPdXRzaWRlRmlsbGFibGVXaW5kb3coaXRlbSkpIHtcclxuXHRcdFx0Ly8g6LaF5Ye66IyD5Zu077ya5oyJIGlzU2hvdyDov4fmu6RcclxuXHRcdFx0cmV0dXJuIGl0ZW0uaXNTaG93ICE9PSAnTic7XHJcblx0XHR9XHJcblx0XHQvLyDlnKjojIPlm7TlhoXvvJrlp4vnu4jmmL7npLpcclxuXHRcdHJldHVybiB0cnVlO1xyXG5cdH0pO1xyXG59KTtcclxuXHJcbi8vIOWxleekuuaVsOmHj1xyXG5jb25zdCB2aXNpYmxlQ291bnQgPSBjb21wdXRlZCgoKSA9PiBmaWx0ZXJlZFJlamVjdGVkTGlzdC52YWx1ZS5sZW5ndGgpO1xyXG4vLyDmgLvmlbDph49cclxuY29uc3QgdG90YWxDb3VudCA9IGNvbXB1dGVkKCgpID0+IHJlamVjdGVkTGlzdC52YWx1ZS5sZW5ndGgpO1xyXG5cclxuLy8g5YiH5o2iIGlzc2hvdyDnirbmgIHvvIjmnKzlnLDmm7TmlrDvvIzpgb/lhY3ph43mlrDor7fmsYLlhajpg6jmlbDmja7vvIlcclxuY29uc3Qgb25Ub2dnbGVJc1Nob3cgPSBhc3luYyAoaXRlbTogYW55KSA9PiB7XHJcblx0dHJ5IHtcclxuXHRcdGF3YWl0IHRpbWVzaGVldFRvZ2dsZUlzU2hvdyhpdGVtLmlkKTtcclxuXHRcdGl0ZW0uaXNTaG93ID0gaXRlbS5pc1Nob3cgPT09ICdZJyA/ICdOJyA6ICdZJztcclxuXHR9IGNhdGNoIHtcclxuXHRcdC8vIOmUmeivr+eUseWFqOWxgOaLpuaIquWkhOeQhlxyXG5cdH1cclxufTtcclxuXHJcbi8vIOWNoeeJh2hvdmVy6IGU5YqoXHJcbmNvbnN0IG9uUmVqZWN0SG92ZXIgPSAoaXRlbTogYW55KSA9PiB7XHJcblx0aG92ZXJlZFJlamVjdElkLnZhbHVlID0gaXRlbS5pZDtcclxufTtcclxuY29uc3Qgb25SZWplY3RMZWF2ZSA9ICgpID0+IHtcclxuXHRob3ZlcmVkUmVqZWN0SWQudmFsdWUgPSBudWxsO1xyXG59O1xyXG5cclxuY29uc3QgbG9hZFJlamVjdGVkID0gYXN5bmMgKCkgPT4ge1xyXG5cdHRyeSB7XHJcblx0XHRjb25zdCB7IGRhdGEgfSA9IGF3YWl0IHRpbWVzaGVldFJlamVjdGVkUGVuZGluZygpO1xyXG5cdFx0cmVqZWN0ZWRMaXN0LnZhbHVlID0gZGF0YSB8fCBbXTtcclxuXHR9IGNhdGNoIHtcclxuXHRcdHJlamVjdGVkTGlzdC52YWx1ZSA9IFtdO1xyXG5cdH1cclxuXHQvLyDmjInpqbPlm57ml7bpl7TmnIDmlrDmjpLluo9cclxuXHRyZWplY3RlZExpc3QudmFsdWUuc29ydCgoYTogYW55LCBiOiBhbnkpID0+IChiLmFwcHJvdmVUaW1lIHx8ICcnKS5sb2NhbGVDb21wYXJlKGEuYXBwcm92ZVRpbWUgfHwgJycpKTtcclxufTtcclxuXHJcbi8vIOavjzMwc+iHquWKqOWIt+aWsOmps+Wbnua4heWNlVxyXG5jb25zdCBzdGFydFJlZnJlc2ggPSAoKSA9PiB7XHJcblx0c3RvcFJlZnJlc2goKTtcclxuXHRyZWZyZXNoVGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB7XHJcblx0XHRsb2FkUmVqZWN0ZWQoKTtcclxuXHR9LCAzMDAwMCk7XHJcbn07XHJcblxyXG5jb25zdCBzdG9wUmVmcmVzaCA9ICgpID0+IHtcclxuXHRpZiAocmVmcmVzaFRpbWVyKSB7XHJcblx0XHRjbGVhckludGVydmFsKHJlZnJlc2hUaW1lcik7XHJcblx0XHRyZWZyZXNoVGltZXIgPSBudWxsO1xyXG5cdH1cclxufTtcclxuXHJcbi8vIOWktOWDj+aWh+Wtl++8muWPlumps+WbnuS6uuWnk+WQjemmluWtl+avjeaIluesrOS4gOS4quWtl+esplxyXG5jb25zdCBhdmF0YXJUZXh0ID0gKG5hbWU/OiBzdHJpbmcpID0+IHtcclxuXHRpZiAoIW5hbWUpIHJldHVybiAnPyc7XHJcblx0cmV0dXJuIG5hbWUudHJpbSgpLmNoYXJBdCgwKS50b1VwcGVyQ2FzZSgpO1xyXG59O1xyXG5cclxuLy8g5qC85byP5YyW6amz5Zue5pe26Ze0XHJcbmNvbnN0IGZvcm1hdFJlamVjdFRpbWUgPSAodGltZT86IHN0cmluZykgPT4ge1xyXG5cdGlmICghdGltZSkgcmV0dXJuICctJztcclxuXHRyZXR1cm4gdGltZS5yZXBsYWNlKCdUJywgJyAnKS5zdWJzdHJpbmcoMCwgMTkpO1xyXG59O1xyXG5cclxuLy8gLS0tLS0tLS0tLSDooajmoLzpq5jluqY6IOWNoOa7oeWJqeS9meepuumXtO+8jOihqOWktOWbuuWumiArIOWQiOiuoeihjCBzdGlja3kg5Zyo5pyA5bqV56uvIC0tLS0tLS0tLS1cclxuY29uc3Qgb25XaW5kb3dSZXNpemUgPSAoKSA9PiB7XHJcblx0d2luZG93SGVpZ2h0LnZhbHVlID0gd2luZG93LmlubmVySGVpZ2h0O1xyXG59O1xyXG5cclxuLy8g5pWw5o2u5Yqg6L2944CB5L6n6L655qCP5bGV5byAL+aKmOWPoOWQjuW8uuWItuWIt+aWsOihqOagvOW4g+WxgFxyXG5jb25zdCByZWZyZXNoVGFibGVMYXlvdXQgPSAoKSA9PiB7XHJcblx0bmV4dFRpY2soKCkgPT4ge1xyXG5cdFx0dGFibGVSZWYudmFsdWU/LmRvTGF5b3V0KCk7XHJcblx0fSk7XHJcbn07XHJcblxyXG53YXRjaChtYXRyaXhSb3dzLCByZWZyZXNoVGFibGVMYXlvdXQsIHsgZGVlcDogdHJ1ZSB9KTtcclxud2F0Y2goYnJvYWRjYXN0Q29sbGFwc2VkLCByZWZyZXNoVGFibGVMYXlvdXQpO1xyXG5cclxuLy8gLS0tLS0tLS0tLSDliJ3lp4vljJYgLS0tLS0tLS0tLVxyXG5jb25zdCBsb2FkQWxsID0gYXN5bmMgKCkgPT4ge1xyXG5cdGF3YWl0IFByb21pc2UuYWxsKFtsb2FkTWF0cml4KCksIGxvYWRSZWplY3RlZCgpLCBsb2FkQmFja2ZpbGwoKV0pO1xyXG59O1xyXG5cclxuY29uc3QgbG9hZEJhY2tmaWxsID0gYXN5bmMgKCkgPT4ge1xyXG5cdGJhY2tmaWxsRGF5cy52YWx1ZSA9IGF3YWl0IGxvYWRCYWNrZmlsbERheXMoKTtcclxufTtcclxuXHJcbm9uTW91bnRlZCgoKSA9PiB7XHJcblx0d2luZG93SGVpZ2h0LnZhbHVlID0gd2luZG93LmlubmVySGVpZ2h0O1xyXG5cdHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCBvbldpbmRvd1Jlc2l6ZSk7XHJcblx0bG9hZEFsbCgpLnRoZW4ocmVmcmVzaFRhYmxlTGF5b3V0KTtcclxuXHRzdGFydFJlZnJlc2goKTtcclxufSk7XHJcblxyXG5vblVubW91bnRlZCgoKSA9PiB7XHJcblx0d2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIG9uV2luZG93UmVzaXplKTtcclxuXHRzdG9wUmVmcmVzaCgpO1xyXG59KTtcclxuPC9zY3JpcHQ+XHJcblxyXG48c3R5bGUgc2NvcGVkPlxyXG4vKiDpobnnm67nrZvpgInmoYYgKi9cclxuLnByb2plY3QtZmlsdGVyIHtcclxuXHR3aWR0aDogMjIwcHg7XHJcbn1cclxuLndlZWstcmFuZ2Uge1xyXG5cdGRpc3BsYXk6IGlubGluZS1ibG9jaztcclxuXHRtaW4td2lkdGg6IDE0MHB4O1xyXG5cdHRleHQtYWxpZ246IGNlbnRlcjtcclxuXHRmb250LXdlaWdodDogNjAwO1xyXG5cdG1hcmdpbjogMCA4cHg7XHJcbn1cclxuLyog5pW05L2T5Yy65Z+fOiDlt6booajljZUyICsg5Y+z5riF5Y2VICovXHJcbi5hcmVhLW1haW4ge1xyXG5cdGRpc3BsYXk6IGZsZXg7XHJcblx0Z2FwOiA4cHg7XHJcblx0ZmxleDogMTtcclxuXHRvdmVyZmxvdzogaGlkZGVuO1xyXG5cdHdpZHRoOiBjYWxjKDEwMCUgLSAyMHB4KTtcclxuXHRtYXJnaW4tbGVmdDogMTBweDtcclxuXHRoZWlnaHQ6IDFweDtcclxufVxyXG4vKiDlt6bkvqc6IOaVtOS9k+ihqOWNlTIg5LuO5LiK5Yiw5LiLICovXHJcbi5hcmVhLWxlZnQge1xyXG5cdGZsZXg6IDE7XHJcblx0ZGlzcGxheTogZmxleDtcclxuXHRmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xyXG5cdGdhcDogMDtcclxuXHRvdmVyZmxvdzogaGlkZGVuO1xyXG59XHJcbi50YWJsZS1jb250YWluZXIge1xyXG5cdGZsZXg6IDE7XHJcblx0b3ZlcmZsb3c6IGhpZGRlbjtcclxufVxyXG4vKiDmjInpkq7ooYzlhoXogZTlr7npvZAgKi9cclxuLmZsZXgge1xyXG5cdGRpc3BsYXk6IGZsZXg7XHJcbn1cclxuLml0ZW1zLWNlbnRlciB7XHJcblx0YWxpZ24taXRlbXM6IGNlbnRlcjtcclxufVxyXG4uZ2FwLTgge1xyXG5cdGdhcDogMDtcclxufVxyXG4vKiDlj7Pkvqc6IOW+heehruiupOa4heWNlSAqL1xyXG4uYXJlYS1yaWdodCB7XHJcblx0d2lkdGg6IDI0OHB4O1xyXG5cdGZsZXgtc2hyaW5rOiAwO1xyXG5cdGRpc3BsYXk6IGZsZXg7XHJcblx0ZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcclxuXHRib3JkZXI6IDFweCBzb2xpZCB2YXIoLS1lbC1ib3JkZXItY29sb3ItbGlnaHQpO1xyXG5cdGJvcmRlci1yYWRpdXM6IDZweDtcclxuXHRiYWNrZ3JvdW5kLWNvbG9yOiB2YXIoLS1lbC1iZy1jb2xvcik7XHJcblx0b3ZlcmZsb3c6IGhpZGRlbjtcclxuXHR0cmFuc2l0aW9uOiB3aWR0aCAwLjI1cztcclxufVxyXG4ucmlnaHQtaGVhZGVyIHtcclxuXHRkaXNwbGF5OiBmbGV4O1xyXG5cdGFsaWduLWl0ZW1zOiBjZW50ZXI7XHJcblx0anVzdGlmeS1jb250ZW50OiBzcGFjZS1iZXR3ZWVuO1xyXG5cdHBhZGRpbmc6IDhweDtcclxuXHRiYWNrZ3JvdW5kLWNvbG9yOiB2YXIoLS1lbC1maWxsLWNvbG9yLWxpZ2h0KTtcclxuXHRmbGV4LXNocmluazogMDtcclxufVxyXG4ucmlnaHQtdGl0bGUge1xyXG5cdGZvbnQtd2VpZ2h0OiA2MDA7XHJcblx0Zm9udC1zaXplOiAxM3B4O1xyXG5cdHdoaXRlLXNwYWNlOiBub3dyYXA7XHJcbn1cclxuLnJpZ2h0LXRpdGxlLWNvdW50IHtcclxuXHRtYXJnaW4tbGVmdDogNHB4O1xyXG5cdGZvbnQtc2l6ZTogMTJweDtcclxuXHRjb2xvcjogdmFyKC0tZWwtdGV4dC1jb2xvci1zZWNvbmRhcnkpO1xyXG5cdGZvbnQtd2VpZ2h0OiA0MDA7XHJcbn1cclxuLnJpZ2h0LWJvZHkge1xyXG5cdGZsZXg6IDE7XHJcblx0b3ZlcmZsb3cteTogYXV0bztcclxuXHRwYWRkaW5nOiA2cHg7XHJcblx0ZGlzcGxheTogZmxleDtcclxuXHRmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xyXG5cdGdhcDogNnB4O1xyXG59XHJcbi8qIOmps+WbnuWNoeeJhyAqL1xyXG4uYnJvYWRjYXN0LWNhcmQge1xyXG5cdHBvc2l0aW9uOiByZWxhdGl2ZTtcclxuXHRib3JkZXI6IDFweCBzb2xpZCB2YXIoLS1lbC1ib3JkZXItY29sb3ItbGlnaHRlcik7XHJcblx0Ym9yZGVyLWxlZnQ6IDNweCBzb2xpZCB2YXIoLS1lbC1jb2xvci1kYW5nZXIpO1xyXG5cdGJvcmRlci1yYWRpdXM6IDZweDtcclxuXHRwYWRkaW5nOiAxMHB4O1xyXG5cdGJhY2tncm91bmQtY29sb3I6IHZhcigtLWVsLWJnLWNvbG9yKTtcclxuXHRib3gtc2hhZG93OiAwIDFweCAycHggcmdiYSgwLCAwLCAwLCAwLjA0KTtcclxuXHR0cmFuc2l0aW9uOiBib3JkZXItY29sb3IgMC4ycywgYm94LXNoYWRvdyAwLjJzLCB0cmFuc2Zvcm0gMC4ycztcclxufVxyXG4uYnJvYWRjYXN0LWNhcmQtaG92ZXIge1xyXG5cdGJvcmRlci1jb2xvcjogdmFyKC0tZWwtY29sb3ItZGFuZ2VyLWxpZ2h0LTUpO1xyXG5cdGJveC1zaGFkb3c6IDAgNHB4IDEycHggcmdiYSgyNDUsIDEwOCwgMTA4LCAwLjE4KTtcclxuXHR0cmFuc2Zvcm06IHRyYW5zbGF0ZVkoLTFweCk7XHJcbn1cclxuLmJyb2FkY2FzdC1jYXJkLWhlYWRlciB7XHJcblx0ZGlzcGxheTogZmxleDtcclxuXHRhbGlnbi1pdGVtczogZmxleC1zdGFydDtcclxuXHRnYXA6IDEwcHg7XHJcbn1cclxuLyog5Y+z5LiK6KeS5pON5L2c5Yy6OiDlt7Lov4fmnJ/mj5DnpLogKyDkupTop5LmmJ/mlLbol4/mjInpkq4gKi9cclxuLmJyb2FkY2FzdC1jYXJkLWFjdGlvbnMge1xyXG5cdHBvc2l0aW9uOiBhYnNvbHV0ZTtcclxuXHR0b3A6IDRweDtcclxuXHRyaWdodDogNHB4O1xyXG5cdGRpc3BsYXk6IGZsZXg7XHJcblx0YWxpZ24taXRlbXM6IGNlbnRlcjtcclxuXHRnYXA6IDRweDtcclxufVxyXG4uYnJvYWRjYXN0LWV4cGlyZWQge1xyXG5cdGZvbnQtc2l6ZTogMTFweDtcclxuXHRsaW5lLWhlaWdodDogMTtcclxuXHRjb2xvcjogdmFyKC0tZWwtdGV4dC1jb2xvci1zZWNvbmRhcnkpO1xyXG59XHJcbi8qIOS6lOinkuaYn+aUtuiXj+aMiemSriAqL1xyXG4uYnJvYWRjYXN0LXN0YXIge1xyXG5cdGN1cnNvcjogcG9pbnRlcjtcclxuXHRmb250LXNpemU6IDE2cHg7XHJcblx0bGluZS1oZWlnaHQ6IDE7XHJcblx0Y29sb3I6ICNlMGUwZTA7XHJcblx0dHJhbnNpdGlvbjogY29sb3IgMC4ycztcclxufVxyXG4uYnJvYWRjYXN0LXN0YXItYWN0aXZlIHtcclxuXHRjb2xvcjogI2U2YTIzYztcclxufVxyXG4uYnJvYWRjYXN0LWF2YXRhciB7XHJcblx0ZmxleC1zaHJpbms6IDA7XHJcblx0d2lkdGg6IDM0cHg7XHJcblx0aGVpZ2h0OiAzNHB4O1xyXG5cdGJvcmRlci1yYWRpdXM6IDUwJTtcclxuXHRkaXNwbGF5OiBmbGV4O1xyXG5cdGFsaWduLWl0ZW1zOiBjZW50ZXI7XHJcblx0anVzdGlmeS1jb250ZW50OiBjZW50ZXI7XHJcblx0Zm9udC1zaXplOiAxNHB4O1xyXG5cdGZvbnQtd2VpZ2h0OiA2MDA7XHJcblx0Y29sb3I6ICNmZmY7XHJcblx0YmFja2dyb3VuZDogbGluZWFyLWdyYWRpZW50KDEzNWRlZywgdmFyKC0tZWwtY29sb3ItZGFuZ2VyKSAwJSwgdmFyKC0tZWwtY29sb3ItZGFuZ2VyLWxpZ2h0LTMpIDEwMCUpO1xyXG5cdGJveC1zaGFkb3c6IDAgMnB4IDRweCByZ2JhKDI0NSwgMTA4LCAxMDgsIDAuMjUpO1xyXG59XHJcbi5icm9hZGNhc3QtaGVhZGVyLW1haW4ge1xyXG5cdGZsZXg6IDE7XHJcblx0bWluLXdpZHRoOiAwO1xyXG5cdGRpc3BsYXk6IGZsZXg7XHJcblx0ZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcclxuXHRnYXA6IDVweDtcclxufVxyXG4uYnJvYWRjYXN0LXRpdGxlLXJvdyB7XHJcblx0ZGlzcGxheTogZmxleDtcclxuXHRhbGlnbi1pdGVtczogY2VudGVyO1xyXG5cdGdhcDogNnB4O1xyXG59XHJcbi8qIOi2heacn+WNoeeJh+WPs+S4iuinkuacieKAnOW3sui/h+acnyvkupTop5LmmJ/igJ3mk43kvZzljLrvvIzmoIfpopjooYzpooTnlZnlj7Pkvqfnqbrpl7Tpgb/lhY3mloflrZfooqvpga7mjKEgKi9cclxuLmJyb2FkY2FzdC1jYXJkLWhlYWRlcjpoYXMoLmJyb2FkY2FzdC1jYXJkLWFjdGlvbnMpIC5icm9hZGNhc3QtdGl0bGUtcm93IHtcclxuXHRwYWRkaW5nLXJpZ2h0OiA1OHB4O1xyXG59XHJcbi5icm9hZGNhc3Qtc3RhdHVzLXRhZyB7XHJcblx0ZmxleC1zaHJpbms6IDA7XHJcblx0Zm9udC1zaXplOiAxMXB4O1xyXG5cdGZvbnQtd2VpZ2h0OiA2MDA7XHJcblx0bGluZS1oZWlnaHQ6IDE7XHJcblx0Y29sb3I6IHZhcigtLWVsLWNvbG9yLWRhbmdlcik7XHJcblx0YmFja2dyb3VuZC1jb2xvcjogdmFyKC0tZWwtY29sb3ItZGFuZ2VyLWxpZ2h0LTkpO1xyXG5cdGJvcmRlcjogMXB4IHNvbGlkIHZhcigtLWVsLWNvbG9yLWRhbmdlci1saWdodC03KTtcclxuXHRib3JkZXItcmFkaXVzOiA0cHg7XHJcblx0cGFkZGluZzogMnB4IDZweDtcclxufVxyXG4uYnJvYWRjYXN0LXRhc2stbmFtZSB7XHJcblx0ZmxleDogMTtcclxuXHRtaW4td2lkdGg6IDA7XHJcblx0Zm9udC1zaXplOiAxM3B4O1xyXG5cdGZvbnQtd2VpZ2h0OiA2MDA7XHJcblx0Y29sb3I6IHZhcigtLWVsLXRleHQtY29sb3ItcHJpbWFyeSk7XHJcblx0b3ZlcmZsb3c6IGhpZGRlbjtcclxuXHR0ZXh0LW92ZXJmbG93OiBlbGxpcHNpcztcclxuXHR3aGl0ZS1zcGFjZTogbm93cmFwO1xyXG59XHJcbi5icm9hZGNhc3QtbWV0YS1yb3cge1xyXG5cdGRpc3BsYXk6IGZsZXg7XHJcblx0ZmxleC13cmFwOiB3cmFwO1xyXG5cdGFsaWduLWl0ZW1zOiBjZW50ZXI7XHJcblx0Z2FwOiAxMHB4O1xyXG59XHJcbi5icm9hZGNhc3QtbWV0YSB7XHJcblx0ZGlzcGxheTogaW5saW5lLWZsZXg7XHJcblx0YWxpZ24taXRlbXM6IGNlbnRlcjtcclxuXHRnYXA6IDRweDtcclxuXHRmb250LXNpemU6IDExcHg7XHJcblx0Y29sb3I6IHZhcigtLWVsLXRleHQtY29sb3Itc2Vjb25kYXJ5KTtcclxufVxyXG4uYnJvYWRjYXN0LWNhcmQtZGl2aWRlciB7XHJcblx0aGVpZ2h0OiAxcHg7XHJcblx0bWFyZ2luOiAxMHB4IDA7XHJcblx0Ym9yZGVyLXRvcDogMXB4IGRhc2hlZCB2YXIoLS1lbC1ib3JkZXItY29sb3ItbGlnaHRlcik7XHJcbn1cclxuLmJyb2FkY2FzdC1jYXJkLWJvZHkge1xyXG5cdGRpc3BsYXk6IGZsZXg7XHJcblx0ZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcclxuXHRnYXA6IDhweDtcclxufVxyXG4uYnJvYWRjYXN0LWluZm8tcm93IHtcclxuXHRkaXNwbGF5OiBmbGV4O1xyXG5cdGZsZXgtd3JhcDogd3JhcDtcclxuXHRhbGlnbi1pdGVtczogY2VudGVyO1xyXG5cdGdhcDogNHB4IDhweDtcclxuXHRmb250LXNpemU6IDExcHg7XHJcbn1cclxuLmJyb2FkY2FzdC1pbmZvLWxhYmVsIHtcclxuXHRjb2xvcjogdmFyKC0tZWwtdGV4dC1jb2xvci1zZWNvbmRhcnkpO1xyXG59XHJcbi5icm9hZGNhc3QtaW5mby12YWx1ZSB7XHJcblx0Y29sb3I6IHZhcigtLWVsLXRleHQtY29sb3ItcHJpbWFyeSk7XHJcblx0Zm9udC13ZWlnaHQ6IDUwMDtcclxufVxyXG4uYnJvYWRjYXN0LWluZm8tZGl2aWRlciB7XHJcblx0d2lkdGg6IDFweDtcclxuXHRoZWlnaHQ6IDEwcHg7XHJcblx0YmFja2dyb3VuZC1jb2xvcjogdmFyKC0tZWwtYm9yZGVyLWNvbG9yKTtcclxufVxyXG4uYnJvYWRjYXN0LWNvbW1lbnQtYm94IHtcclxuXHRkaXNwbGF5OiBmbGV4O1xyXG5cdGZsZXgtZGlyZWN0aW9uOiBjb2x1bW47XHJcblx0Z2FwOiA1cHg7XHJcblx0cGFkZGluZzogOHB4O1xyXG5cdGJvcmRlci1yYWRpdXM6IDVweDtcclxuXHRiYWNrZ3JvdW5kLWNvbG9yOiB2YXIoLS1lbC1maWxsLWNvbG9yLWxpZ2h0KTtcclxuXHRib3JkZXI6IDFweCBzb2xpZCB2YXIoLS1lbC1ib3JkZXItY29sb3ItbGlnaHRlcik7XHJcbn1cclxuLmJyb2FkY2FzdC1jb21tZW50LWxhYmVsIHtcclxuXHRhbGlnbi1zZWxmOiBmbGV4LXN0YXJ0O1xyXG5cdGZvbnQtc2l6ZTogMTFweDtcclxuXHRmb250LXdlaWdodDogNjAwO1xyXG5cdGxpbmUtaGVpZ2h0OiAxO1xyXG5cdGNvbG9yOiB2YXIoLS1lbC1jb2xvci1kYW5nZXIpO1xyXG5cdGJhY2tncm91bmQtY29sb3I6IHZhcigtLWVsLWNvbG9yLWRhbmdlci1saWdodC05KTtcclxuXHRib3JkZXI6IDFweCBzb2xpZCB2YXIoLS1lbC1jb2xvci1kYW5nZXItbGlnaHQtNyk7XHJcblx0Ym9yZGVyLXJhZGl1czogNHB4O1xyXG5cdHBhZGRpbmc6IDJweCA2cHg7XHJcbn1cclxuLmJyb2FkY2FzdC1jb21tZW50LXRleHQge1xyXG5cdGZvbnQtc2l6ZTogMTJweDtcclxuXHRsaW5lLWhlaWdodDogMS42O1xyXG5cdGNvbG9yOiB2YXIoLS1lbC10ZXh0LWNvbG9yLXJlZ3VsYXIpO1xyXG5cdGRpc3BsYXk6IC13ZWJraXQtYm94O1xyXG5cdC13ZWJraXQtbGluZS1jbGFtcDogNDtcclxuXHQtd2Via2l0LWJveC1vcmllbnQ6IHZlcnRpY2FsO1xyXG5cdG92ZXJmbG93OiBoaWRkZW47XHJcbn1cclxuLyog5bem5L6n5YaF5a655qC35byPICovXHJcbi50YXNrLWNlbGwge1xyXG5cdGRpc3BsYXk6IGZsZXg7XHJcblx0ZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcclxuXHRnYXA6IDJweDtcclxuXHRhbGlnbi1pdGVtczogZmxleC1zdGFydDtcclxufVxyXG4udGFzay1uYW1lIHtcclxuXHRmb250LXdlaWdodDogNTAwO1xyXG5cdGxpbmUtaGVpZ2h0OiAxLjM7XHJcblx0b3ZlcmZsb3c6IGhpZGRlbjtcclxuXHR0ZXh0LW92ZXJmbG93OiBlbGxpcHNpcztcclxuXHR3aGl0ZS1zcGFjZTogbm93cmFwO1xyXG5cdG1heC13aWR0aDogMTYwcHg7XHJcbn1cclxuLmZpbGwtY2VsbCB7XHJcblx0Y3Vyc29yOiBwb2ludGVyO1xyXG5cdG1pbi1oZWlnaHQ6IDI2cHg7XHJcblx0ZGlzcGxheTogZmxleDtcclxuXHRhbGlnbi1pdGVtczogY2VudGVyO1xyXG5cdGp1c3RpZnktY29udGVudDogY2VudGVyO1xyXG5cdGJvcmRlci1yYWRpdXM6IDRweDtcclxuXHRib3JkZXI6IDFweCBzb2xpZCB0cmFuc3BhcmVudDtcclxuXHR0cmFuc2l0aW9uOiBiYWNrZ3JvdW5kLWNvbG9yIDAuMnMsIGJvcmRlci1jb2xvciAwLjJzO1xyXG59XHJcbi5maWxsLWNlbGw6bm90KC5maWxsLWNlbGwtZGlzYWJsZWQpOmhvdmVyIHtcclxuXHRiYWNrZ3JvdW5kLWNvbG9yOiByZ2JhKDY0LCAxNTgsIDI1NSwgMC4xMik7XHJcblx0Ym9yZGVyLWNvbG9yOiB2YXIoLS1lbC1jb2xvci1wcmltYXJ5KTtcclxufVxyXG4uY2VsbC1ob3VycyB7XHJcblx0ZGlzcGxheTogaW5saW5lLWZsZXg7XHJcblx0YWxpZ24taXRlbXM6IGNlbnRlcjtcclxuXHRqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcclxuXHRtaW4td2lkdGg6IDYwcHg7XHJcblx0aGVpZ2h0OiAyNHB4O1xyXG5cdHBhZGRpbmc6IDAgNnB4O1xyXG5cdGJvcmRlci1yYWRpdXM6IDRweDtcclxuXHRiYWNrZ3JvdW5kLWNvbG9yOiByZ2JhKDY0LCAxNTgsIDI1NSwgMC4xNSk7XHJcblx0Y29sb3I6ICM0MDllZmY7XHJcblx0Zm9udC13ZWlnaHQ6IDYwMDtcclxufVxyXG4vKiDlu7bmnJ/miqXorabnga86IOe6oj3otoXmnJ/lu7bmnJ8sIOe7vz3mraPluLggKi9cclxuLmRlbGF5LWxpZ2h0IHtcclxuXHRkaXNwbGF5OiBpbmxpbmUtYmxvY2s7XHJcblx0d2lkdGg6IDE0cHg7XHJcblx0aGVpZ2h0OiAxNHB4O1xyXG5cdG1hcmdpbi1yaWdodDogNnB4O1xyXG5cdGJvcmRlci1yYWRpdXM6IDUwJTtcclxuXHR2ZXJ0aWNhbC1hbGlnbjogbWlkZGxlO1xyXG59XHJcbi5kZWxheS1saWdodC5pcy1kZWxheWVkIHtcclxuXHRiYWNrZ3JvdW5kLWNvbG9yOiAjZjU2YzZjO1xyXG5cdGJveC1zaGFkb3c6IDAgMCA2cHggcmdiYSgyNDUsIDEwOCwgMTA4LCAwLjgpO1xyXG59XHJcbi5kZWxheS1saWdodC5pcy1ub3JtYWwge1xyXG5cdGJhY2tncm91bmQtY29sb3I6ICM2N2MyM2E7XHJcblx0Ym94LXNoYWRvdzogMCAwIDZweCByZ2JhKDEwMywgMTk0LCA1OCwgMC44KTtcclxufVxyXG4uY2VsbC1zdC1BUFBST1ZFRCB7XHJcblx0YmFja2dyb3VuZC1jb2xvcjogcmdiYSgxMDMsIDE5NCwgNTgsIDAuMTUpO1xyXG5cdGNvbG9yOiAjNjdjMjNhO1xyXG59XHJcbi5jZWxsLXN0LVNVQk1JVFRFRCB7XHJcblx0YmFja2dyb3VuZC1jb2xvcjogcmdiYSgyMzAsIDE2MiwgNjAsIDAuMTgpO1xyXG5cdGNvbG9yOiAjZTZhMjNjO1xyXG59XHJcbi5jZWxsLXN0LVJFSkVDVEVEIHtcclxuXHRiYWNrZ3JvdW5kLWNvbG9yOiByZ2JhKDI0NSwgMTA4LCAxMDgsIDAuMTUpO1xyXG5cdGNvbG9yOiAjZjU2YzZjO1xyXG59XHJcbi5jZWxsLXN0LURSQUZUIHtcclxuXHRiYWNrZ3JvdW5kLWNvbG9yOiByZ2JhKDY0LCAxNTgsIDI1NSwgMC4xNSk7XHJcblx0Y29sb3I6ICM0MDllZmY7XHJcbn1cclxuLmNlbGwtZW1wdHkge1xyXG5cdGNvbG9yOiB2YXIoLS1lbC10ZXh0LWNvbG9yLXBsYWNlaG9sZGVyKTtcclxufVxyXG4uZmlsbC1jZWxsLWRpc2FibGVkIHtcclxuXHRjdXJzb3I6IG5vdC1hbGxvd2VkO1xyXG5cdGJhY2tncm91bmQtY29sb3I6IHZhcigtLWVsLWRpc2FibGVkLWJnLWNvbG9yKTtcclxuXHRib3JkZXItcmFkaXVzOiA0cHg7XHJcbn1cclxuLmZpbGwtY2VsbC1kaXNhYmxlZDpob3ZlciB7XHJcblx0YmFja2dyb3VuZC1jb2xvcjogdmFyKC0tZWwtZGlzYWJsZWQtYmctY29sb3IpO1xyXG59XHJcbi8qIOWQiOiuoeihjOagt+W8j++8mmVsLXRhYmxlIOiHquW4piBmb290ZXIg5Zu65a6a5Zyo5bqV6YOoICovXHJcbjpkZWVwKC5lbC10YWJsZV9fZm9vdGVyLXdyYXBwZXIgLmVsLXRhYmxlX19jZWxsKSB7XHJcblx0YmFja2dyb3VuZC1jb2xvcjogdmFyKC0tZWwtZmlsbC1jb2xvci1saWdodGVyKSAhaW1wb3J0YW50O1xyXG5cdGZvbnQtd2VpZ2h0OiA2MDA7XHJcbn1cclxuOmRlZXAoLmVsLXRhYmxlX19mb290ZXItd3JhcHBlciAuZWwtdGFibGVfX2NlbGw6Zmlyc3QtY2hpbGQgLmNlbGwpIHtcclxuXHR2aXNpYmlsaXR5OiBoaWRkZW47XHJcbn1cclxuOmRlZXAoLmVsLXRhYmxlX19mb290ZXItd3JhcHBlciAuZWwtdGFibGVfX2NlbGw6bnRoLWNoaWxkKDIpIC5jZWxsKSB7XHJcblx0Y29sb3I6IHZhcigtLWVsLXRleHQtY29sb3ItcHJpbWFyeSk7XHJcbn1cclxuLyog6amz5Zue5Y2h54mHaG92ZXLogZTliqjpq5jkuq4gKi9cclxuLmNlbGwtaGlnaGxpZ2h0IHtcclxuXHRiYWNrZ3JvdW5kLWNvbG9yOiByZ2JhKDY0LCAxNTgsIDI1NSwgMC4xOCkgIWltcG9ydGFudDtcclxuXHRib3JkZXItcmFkaXVzOiA0cHg7XHJcbn1cclxuLnJvdy10b3RhbCB7XHJcblx0Zm9udC13ZWlnaHQ6IDYwMDtcclxuXHRjb2xvcjogIzQwOWVmZjtcclxufVxyXG4vKiDlt6Xml7bmipXlhaU6IOW3suaKleWFpeW3peaXtiAvIOmihOS8sOW3peaXtiAqL1xyXG4ucm93LWhvdXJzLWlucHV0IHtcclxuXHRmb250LXdlaWdodDogNjAwO1xyXG5cdGNvbG9yOiB2YXIoLS1lbC10ZXh0LWNvbG9yLXByaW1hcnkpO1xyXG59XHJcbi5kYXktaGVhZGVyIHtcclxuXHRsaW5lLWhlaWdodDogMS4zO1xyXG5cdGZvbnQtd2VpZ2h0OiA2MDA7XHJcbn1cclxuLmRheS1kYXRlIHtcclxuXHRmb250LXdlaWdodDogNDAwO1xyXG5cdGZvbnQtc2l6ZTogMTFweDtcclxuXHRjb2xvcjogdmFyKC0tZWwtdGV4dC1jb2xvci1zZWNvbmRhcnkpO1xyXG59XHJcbi8qIOWhq+aKpeivtOaYjiBhbGVydO+8muS9v+eUqOS4u+mimOiTneiJsuiwgyAqL1xyXG46ZGVlcCguZWwtYWxlcnQtLWluZm8pIHtcclxuXHRiYWNrZ3JvdW5kOiB2YXIoLS1lbC1jb2xvci1wcmltYXJ5LWxpZ2h0LTkpO1xyXG5cdGJvcmRlcjogMXB4IHNvbGlkIHZhcigtLWVsLWNvbG9yLXByaW1hcnktbGlnaHQtNyk7XHJcblx0Ym9yZGVyLWxlZnQ6IDNweCBzb2xpZCB2YXIoLS1lbC1jb2xvci1wcmltYXJ5KTtcclxuXHRjb2xvcjogdmFyKC0tZWwtY29sb3ItcHJpbWFyeSk7XHJcblx0Ym9yZGVyLXJhZGl1czogNnB4O1xyXG59XHJcbjpkZWVwKC5lbC1hbGVydC0taW5mbyAuZWwtYWxlcnRfX2Rlc2NyaXB0aW9uKSB7XHJcblx0Y29sb3I6IHZhcigtLWVsLWNvbG9yLXByaW1hcnkpO1xyXG59XHJcbjwvc3R5bGU+XHJcblxyXG48c3R5bGU+XHJcbi8qIOWQiOiuoeihjOaXpeWQiOiuoei2hei/hzE25bCP5pe26K2m5ZGKICovXHJcbi5zdW1tYXJ5LXdhcm5pbmcge1xyXG5cdGNvbG9yOiAjZTZhMjNjO1xyXG5cdGZvbnQtd2VpZ2h0OiA3MDA7XHJcbn1cclxuLyog5bel5pe25Y2V5YWD5qC8IHRvb2x0aXA6IOS9v+eUqOS4u+mimOiTneiJsuiwg++8jOa3sea1heiJsuaooeW8j+iHqumAguW6lCAqL1xyXG4uY2VsbC10b29sdGlwLXBvcHBlciB7XHJcblx0d2hpdGUtc3BhY2U6IHByZS1saW5lO1xyXG5cdGxpbmUtaGVpZ2h0OiAxLjY7XHJcblx0Zm9udC1zaXplOiAxMnB4O1xyXG5cdG1heC13aWR0aDogMzYwcHg7XHJcblx0d29yZC13cmFwOiBicmVhay13b3JkO1xyXG5cdGJhY2tncm91bmQ6IHZhcigtLWVsLWNvbG9yLXByaW1hcnktbGlnaHQtOSkgIWltcG9ydGFudDtcclxuXHRib3JkZXI6IDFweCBzb2xpZCB2YXIoLS1lbC1jb2xvci1wcmltYXJ5LWxpZ2h0LTcpICFpbXBvcnRhbnQ7XHJcblx0Ym9yZGVyLWxlZnQ6IDNweCBzb2xpZCB2YXIoLS1lbC1jb2xvci1wcmltYXJ5KSAhaW1wb3J0YW50O1xyXG5cdGNvbG9yOiB2YXIoLS1lbC10ZXh0LWNvbG9yLXByaW1hcnkpICFpbXBvcnRhbnQ7XHJcblx0Ym94LXNoYWRvdzogdmFyKC0tZWwtYm94LXNoYWRvdy1saWdodCkgIWltcG9ydGFudDtcclxuXHRib3JkZXItcmFkaXVzOiA2cHggIWltcG9ydGFudDtcclxuXHRwYWRkaW5nOiAxMHB4IDEycHggIWltcG9ydGFudDtcclxufVxyXG4uY2VsbC10b29sdGlwLXBvcHBlciAuZWwtcG9wcGVyX19hcnJvdzo6YmVmb3JlIHtcclxuXHRiYWNrZ3JvdW5kOiB2YXIoLS1lbC1jb2xvci1wcmltYXJ5LWxpZ2h0LTkpICFpbXBvcnRhbnQ7XHJcblx0Ym9yZGVyLWNvbG9yOiB2YXIoLS1lbC1jb2xvci1wcmltYXJ5LWxpZ2h0LTcpICFpbXBvcnRhbnQ7XHJcbn1cclxuLmNlbGwtdG9vbHRpcC1wb3BwZXIgZW0ge1xyXG5cdGZvbnQtc3R5bGU6IG5vcm1hbDtcclxuXHRmb250LXdlaWdodDogNjAwO1xyXG5cdGNvbG9yOiB2YXIoLS1lbC1jb2xvci1wcmltYXJ5KTtcclxufVxyXG48L3N0eWxlPlxyXG4iXSwiZmlsZSI6IkQ6L3BpZ3gtcHJvamVjdC9yZWZhY3Rvci11aS9zcmMvdmlld3MvcHJvamVjdC90aW1lc2hlZXQvaW5kZXgudnVlIn0=