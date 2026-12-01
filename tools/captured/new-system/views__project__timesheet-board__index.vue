import { createHotContext as __vite__createHotContext } from "/@vite/client";import.meta.hot = __vite__createHotContext("/src/views/project/timesheet-board/index.vue");import { defineComponent as _defineComponent } from "/node_modules/.vite/deps/vue.js?v=9f3ba2ee";
import { timesheetCalendar, loadBackfillDays, DEFAULT_BACKFILL_DAYS } from "/src/api/project/timesheet.ts";
import { wbsTaskSelectable } from "/src/api/project/wbsTask.ts";
import { Timer, Document, Calendar, TrendCharts } from "/node_modules/.vite/deps/@element-plus_icons-vue.js?v=0fc2e3db";
import VChart from "/node_modules/.vite/deps/vue-echarts.js?v=c2a83917";
import { use } from "/node_modules/.vite/deps/echarts_core.js?v=21055cee";
import { BarChart } from "/node_modules/.vite/deps/echarts_charts.js?v=723b1154";
import { GridComponent, LegendComponent, TitleComponent, TooltipComponent, DataZoomComponent } from "/node_modules/.vite/deps/echarts_components.js?v=ad15113d";
import { CanvasRenderer } from "/node_modules/.vite/deps/echarts_renderers.js?v=7d4a0d78";
import { useI18n } from "/node_modules/.vite/deps/vue-i18n.js?v=28adbe43";
import { defineComponent } from "/node_modules/.vite/deps/vue.js?v=9f3ba2ee";

import { ref, computed, watch, onMounted } from "/node_modules/.vite/deps/vue.js?v=9f3ba2ee";
const __default__ = defineComponent({ name: "ProjectTimesheetBoard" });
const _sfc_main = /*@__PURE__*/ _defineComponent({
	...__default__,
	setup(__props, { expose: __expose }) {
		__expose();
		use([
			TitleComponent,
			TooltipComponent,
			LegendComponent,
			GridComponent,
			DataZoomComponent,
			BarChart,
			CanvasRenderer
		]);
		const { t } = useI18n();
		// åé¡µç¶æ
		const queryParams = ref({
			page: 1,
			limit: 10
		});
		const onPageChange = (page) => {
			queryParams.value.page = page;
		};
		const onSizeChange = (size) => {
			queryParams.value.limit = size;
			queryParams.value.page = 1;
		};
		// å½åæ¥ææ¯å¦è¶åºå¡«æ¥çªå£
		const isOutsideWindow = computed(() => {
			const today = new Date();
			today.setHours(23, 59, 59, 999);
			const selectedDate = new Date(workDate.value);
			const min = new Date();
			min.setDate(min.getDate() - (backfillDays.value - 1));
			min.setHours(0, 0, 0, 0);
			return selectedDate < min || selectedDate > today;
		});
		// å¡«æ¥çªå£åè¿æ»¤ CLOSED ä»»å¡ï¼è¶åºçªå£åªæ¾ç¤ºå·²å¡«æ¥å·¥æ¶çä»»å¡
		const filteredTaskList = computed(() => {
			if (isOutsideWindow.value) {
				// è¶åºå¡«æ¥çªå£: åªæ¾ç¤ºå·²å¡«æ¥å·¥æ¶çä»»å¡
				const filledTaskIds = new Set(dayRecords.value.map((r) => String(r.wbsTaskId)));
				return taskList.value.filter((task) => filledTaskIds.has(String(task.id)));
			}
			// å¡«æ¥çªå£å: è¿æ»¤ CLOSED ä»»å¡
			return taskList.value.filter((task) => task.status !== "CLOSED");
		});
		// åé¡µåçä»»å¡åè¡¨
		const paginatedTaskList = computed(() => {
			const { page, limit } = queryParams.value;
			const start = (page - 1) * limit;
			return filteredTaskList.value.slice(start, start + limit);
		});
		const tableStyle = {
			cellStyle: () => ({ padding: "4px 0" }),
			headerCellStyle: () => ({ padding: "4px 0" })
		};
		const fmtDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
		// ---------- å·¥ä½æ¥æ (å¤©ç»´åº¦å¥å£ï¼åæè¿å¡«æ¥å¤©æ°éå¶) ----------
		const workDate = ref(fmtDate(new Date()));
		const backfillDays = ref(DEFAULT_BACKFILL_DAYS);
		const disabledDate = (date) => {
			// æªæ¥æ¥æ ä¸å¯éä¸­ï¼Element Plus ä¼ç¦ç¨
			const today = new Date();
			today.setHours(23, 59, 59, 999);
			return date.getTime() > today.getTime();
		};
		// æ¥æéæ©å¨ååæ ¼æ ·å¼
		// - å¯å¡«æ¥èå´: æµèè²ååèæ¯
		// - ä¸å¯å¡«æ¥çåå²æ¥æ: ç°è²æå­ï¼ä¸ç¦æ­¢éæ©
		// - æªæ¥æ¥æ: Element Plus disabled ä¼èªå¨ç°æ
		const dateCellClass = (data) => {
			const date = new Date(data.date);
			date.setHours(0, 0, 0, 0);
			const today = new Date();
			today.setHours(0, 0, 0, 0);
			const min = new Date();
			min.setDate(min.getDate() - (backfillDays.value - 1));
			min.setHours(0, 0, 0, 0);
			if (date > today) {
				// æªæ¥æ¥æ: ä¾èµ :disabled-dateï¼è¿éä¸é¢å¤å ç±»
				return "";
			}
			if (date >= min && date <= today) {
				// å¯å¡«æ¥èå´: æµèè²ååèæ¯
				return "backfill-date-cell";
			}
			// ä¸å¯å¡«æ¥çåå²æ¥æ: ç°è²æå­
			return "out-of-window-date-cell";
		};
		// ---------- æçä»»å¡ ----------
		const taskList = ref([]);
		const taskLoading = ref(false);
		const loadTasks = async () => {
			taskLoading.value = true;
			try {
				const { data } = await wbsTaskSelectable();
				taskList.value = data || [];
			} catch {
				taskList.value = [];
			} finally {
				taskLoading.value = false;
			}
		};
		// ç´¯è®¡å¡«æ¥å·²è¶è®¡åå·¥ææ¶æ çº¢
		const overFilled = (task) => task.planDuration != null && (task.filledHours ?? 0) > Number(task.planDuration);
		// ä»»å¡ç¶æå±ç¤ºæ å° (WBS ä»»å¡ 6 æ)
		const taskStatusLabel = (status) => {
			const map = {
				UNRELEASED: t("timesheetBoard.taskStatusUNRELEASED"),
				NOT_STARTED: t("timesheetBoard.taskStatusNOT_STARTED"),
				IN_PROGRESS: t("timesheetBoard.taskStatusIN_PROGRESS"),
				PAUSED: t("timesheetBoard.taskStatusPAUSED"),
				PENDING_REVIEW: t("timesheetBoard.taskStatusPENDING_REVIEW"),
				CLOSED: t("timesheetBoard.taskStatusCLOSED")
			};
			return map[status] || status;
		};
		const taskStatusTag = (status) => {
			const map = {
				UNRELEASED: "info",
				NOT_STARTED: "success",
				IN_PROGRESS: "success",
				PAUSED: "warning",
				PENDING_REVIEW: "primary",
				CLOSED: "info"
			};
			return map[status] || "info";
		};
		// ---------- æçå·¥æ¶è®°å½ (ææå è½½ï¼åç«¯æå¤©è¿æ»¤) ----------
		const monthRecords = ref([]);
		const loadRecords = async () => {
			try {
				const yearMonth = workDate.value.slice(0, 7);
				const { data } = await timesheetCalendar({ yearMonth });
				monthRecords.value = data || [];
			} catch {
				monthRecords.value = [];
			}
		};
		const loadAll = async () => {
			await Promise.all([
				loadTasks(),
				loadRecords(),
				loadBackfill()
			]);
		};
		const loadBackfill = async () => {
			backfillDays.value = await loadBackfillDays();
		};
		// å½æ¥è®°å½ (ç¨äºç»è®¡è®¡ç®)
		const dayRecords = computed(() => monthRecords.value.filter((r) => r.workDate === workDate.value));
		// å½æ¥æ»å·¥æ¶ / æ¬ææ»å·¥æ¶
		const dayTotalHours = computed(() => dayRecords.value.reduce((sum, r) => sum + Number(r.workHours || 0), 0));
		const monthTotalHours = computed(() => monthRecords.value.reduce((sum, r) => sum + Number(r.workHours || 0), 0));
		// æ¬å¨æ»å·¥æ¶ / æ¬å¨å·²å®¡æ¹å·¥æ¶
		const weekTotalHours = computed(() => {
			const selected = new Date(workDate.value);
			const dayOfWeek = selected.getDay();
			const monday = new Date(selected);
			monday.setDate(monday.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
			const sunday = new Date(monday);
			sunday.setDate(sunday.getDate() + 6);
			return monthRecords.value.filter((r) => {
				const d = new Date(r.workDate);
				return d >= monday && d <= sunday;
			}).reduce((sum, r) => sum + Number(r.workHours || 0), 0);
		});
		const weekApprovedHours = computed(() => {
			const selected = new Date(workDate.value);
			const dayOfWeek = selected.getDay();
			const monday = new Date(selected);
			monday.setDate(monday.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
			const sunday = new Date(monday);
			sunday.setDate(sunday.getDate() + 6);
			return monthRecords.value.filter((r) => {
				const d = new Date(r.workDate);
				return d >= monday && d <= sunday && r.status === "APPROVED";
			}).reduce((sum, r) => sum + Number(r.workHours || 0), 0);
		});
		// æ¬æå·²å®¡æ¹å·¥æ¶
		const monthApprovedHours = computed(() => monthRecords.value.filter((r) => r.status === "APPROVED").reduce((sum, r) => sum + Number(r.workHours || 0), 0));
		// æä»»å¡å¨éå®æ¥æçå·²å¡«å·¥æ¶
		const taskDayHours = (taskId) => dayRecords.value.filter((r) => String(r.wbsTaskId) === String(taskId)).reduce((sum, r) => sum + Number(r.workHours || 0), 0);
		// æä»»å¡å¨éå®æ¥æçå·¥ä½åå®¹æè¿° (å¤æ¡ä»¥ï¼æ¼æ¥)
		const taskDayDesc = (taskId) => dayRecords.value.filter((r) => String(r.wbsTaskId) === String(taskId) && r.workDesc).map((r) => r.workDesc).join("ï¼");
		// æä»»å¡å¨éå®æ¥æçå®¡æ¹ç¶æ
		const taskDayStatus = (taskId) => {
			const record = dayRecords.value.find((r) => String(r.wbsTaskId) === String(taskId));
			return record ? record.status : null;
		};
		// å·¥æ¶è®°å½å®¡æ¹ç¶æå±ç¤ºæ å°
		const timesheetStatusLabel = (status) => {
			const map = {
				DRAFT: t("timesheetBoard.draft"),
				REJECTED: t("timesheetBoard.rejected"),
				SUBMITTED: t("timesheetBoard.submitted"),
				APPROVED: t("timesheetBoard.approved")
			};
			return map[status] || status;
		};
		const timesheetStatusTag = (status) => {
			const map = {
				DRAFT: "info",
				REJECTED: "danger",
				SUBMITTED: "warning",
				APPROVED: "success"
			};
			return map[status] || "info";
		};
		// ---------- æåº¦å å æ±ç¶å¾ ----------
		const daysInMonth = computed(() => {
			const [year, month] = workDate.value.split("-").map(Number);
			return new Date(year, month, 0).getDate();
		});
		const chartDates = computed(() => {
			const [, month] = workDate.value.split("-").map(Number);
			return Array.from({ length: daysInMonth.value }, (_, i) => `${month}/${i + 1}`);
		});
		// éä¸­çæ¥ææ ç­¾ (æ/æ¥), ç¨äºæ±ç¶å¾é«äº®å½åéä¸­çå·¥ä½æ¥æ
		const selectedDayLabel = computed(() => {
			const [, month, day] = workDate.value.split("-").map(Number);
			return `${month}/${day}`;
		});
		// æå¤©ç»è®¡åç¶æå·¥æ¶
		const chartSeriesData = computed(() => {
			const [year, month] = workDate.value.split("-").map(Number);
			const days = daysInMonth.value;
			const draft = new Array(days).fill(0);
			const rejected = new Array(days).fill(0);
			const submitted = new Array(days).fill(0);
			const approved = new Array(days).fill(0);
			monthRecords.value.forEach((r) => {
				const d = new Date(r.workDate);
				if (d.getFullYear() === year && d.getMonth() + 1 === month) {
					const idx = d.getDate() - 1;
					const hours = Number(r.workHours || 0);
					if (r.status === "DRAFT") {
						draft[idx] += hours;
					} else if (r.status === "REJECTED") {
						rejected[idx] += hours;
					} else if (r.status === "SUBMITTED") {
						submitted[idx] += hours;
					} else if (r.status === "APPROVED") {
						approved[idx] += hours;
					}
				}
			});
			return {
				draft,
				rejected,
				submitted,
				approved
			};
		});
		const chartOption = computed(() => {
			// æ¾å°å½åéä¸­æ¥æå¨xè½´ä¸­çç´¢å¼
			const selectedIndex = chartDates.value.findIndex((date) => date === selectedDayLabel.value);
			// ä¸ºæ¯ä¸ªç³»åæ·»å éä¸­æ¥æçèçº¿è¾¹æ¡æ ·å¼
			const processSeriesData = (data, color) => {
				return data.map((value, index) => {
					if (index === selectedIndex && value > 0) {
						return {
							value,
							itemStyle: {
								borderType: "dashed",
								borderWidth: 2,
								borderColor: color
							}
						};
					}
					return value;
				});
			};
			// é«äº®xè½´æ ç­¾ï¼å½åéä¸­æ¥ææå­å ç²åè²
			const xAxisData = chartDates.value.map((date, index) => {
				if (index === selectedIndex) {
					return {
						value: date,
						textStyle: {
							color: "#409eff",
							fontWeight: "bold",
							fontSize: 13
						}
					};
				}
				return date;
			});
			return {
				tooltip: {
					trigger: "axis",
					axisPointer: { type: "shadow" },
					formatter: (params) => {
						let tip = `<strong>${params[0].axisValue}</strong><br/>`;
						let total = 0;
						params.forEach((p) => {
							if (p.value > 0) {
								tip += `${p.marker} ${p.seriesName}: ${p.value}h<br/>`;
								total += p.value;
							}
						});
						tip += `<br/>åè®¡: <strong>${total}h</strong>`;
						return tip;
					}
				},
				legend: {
					data: [
						{
							name: t("timesheetBoard.chartDraft"),
							icon: "roundRect"
						},
						{
							name: t("timesheetBoard.chartRejected"),
							icon: "roundRect"
						},
						{
							name: t("timesheetBoard.chartSubmitted"),
							icon: "roundRect"
						},
						{
							name: t("timesheetBoard.chartApproved"),
							icon: "roundRect"
						}
					],
					bottom: 22,
					itemWidth: 14,
					itemHeight: 10,
					itemGap: 24
				},
				grid: {
					left: "3%",
					right: "4%",
					bottom: "22%",
					top: "4%",
					containLabel: true
				},
				dataZoom: [{
					type: "slider",
					show: true,
					start: 0,
					end: 35,
					height: 14,
					bottom: 2,
					borderColor: "#e5e7eb",
					fillerColor: "rgba(64,158,255,0.15)",
					handleStyle: { color: "#409eff" }
				}],
				xAxis: {
					type: "category",
					data: xAxisData,
					axisLabel: { fontSize: 11 }
				},
				yAxis: {
					type: "value",
					name: "å·¥æ¶(h)",
					nameTextStyle: { fontSize: 12 }
				},
				series: [
					{
						name: t("timesheetBoard.chartDraft"),
						type: "bar",
						stack: "total",
						data: processSeriesData(chartSeriesData.value.draft, "#909399"),
						color: "#909399",
						barMaxWidth: 28
					},
					{
						name: t("timesheetBoard.chartRejected"),
						type: "bar",
						stack: "total",
						data: processSeriesData(chartSeriesData.value.rejected, "#f56c6c"),
						color: "#f56c6c",
						barMaxWidth: 28
					},
					{
						name: t("timesheetBoard.chartSubmitted"),
						type: "bar",
						stack: "total",
						data: processSeriesData(chartSeriesData.value.submitted, "#e6a23c"),
						color: "#e6a23c",
						barMaxWidth: 28
					},
					{
						name: t("timesheetBoard.chartApproved"),
						type: "bar",
						stack: "total",
						data: processSeriesData(chartSeriesData.value.approved, "#67c23a"),
						color: "#67c23a",
						barMaxWidth: 28
					}
				]
			};
		});
		// åæ¢æ¥æ: è·¨ææ¶éæ°å è½½å½æè®°å½
		watch(workDate, (val, old) => {
			if (val && val.slice(0, 7) !== (old || "").slice(0, 7)) {
				loadRecords();
			}
		});
		onMounted(() => {
			loadAll();
		});
		const __returned__ = {
			t,
			queryParams,
			onPageChange,
			onSizeChange,
			isOutsideWindow,
			filteredTaskList,
			paginatedTaskList,
			tableStyle,
			fmtDate,
			workDate,
			backfillDays,
			disabledDate,
			dateCellClass,
			taskList,
			taskLoading,
			loadTasks,
			overFilled,
			taskStatusLabel,
			taskStatusTag,
			monthRecords,
			loadRecords,
			loadAll,
			loadBackfill,
			dayRecords,
			dayTotalHours,
			monthTotalHours,
			weekTotalHours,
			weekApprovedHours,
			monthApprovedHours,
			taskDayHours,
			taskDayDesc,
			taskDayStatus,
			timesheetStatusLabel,
			timesheetStatusTag,
			daysInMonth,
			chartDates,
			selectedDayLabel,
			chartSeriesData,
			chartOption,
			get Timer() {
				return Timer;
			},
			get Document() {
				return Document;
			},
			get Calendar() {
				return Calendar;
			},
			get TrendCharts() {
				return TrendCharts;
			},
			get VChart() {
				return VChart;
			}
		};
		Object.defineProperty(__returned__, "__isScriptSetup", {
			enumerable: false,
			value: true
		});
		return __returned__;
	}
});
import { createCommentVNode as _createCommentVNode, toDisplayString as _toDisplayString, normalizeClass as _normalizeClass, createElementVNode as _createElementVNode, resolveComponent as _resolveComponent, withCtx as _withCtx, createVNode as _createVNode, createTextVNode as _createTextVNode, openBlock as _openBlock, createBlock as _createBlock, createElementBlock as _createElementBlock, normalizeStyle as _normalizeStyle, resolveDirective as _resolveDirective, withDirectives as _withDirectives, vShow as _vShow } from "/node_modules/.vite/deps/vue.js?v=9f3ba2ee";
const _hoisted_1 = { class: "layout-padding" };
const _hoisted_2 = { class: "layout-padding-auto layout-padding-view" };
const _hoisted_3 = { class: "flex items-center gap-1 mb-1" };
const _hoisted_4 = { class: "mini-stat-label" };
const _hoisted_5 = { class: "mini-stat-value mini-stat-blue" };
const _hoisted_6 = { class: "flex items-center gap-1 mb-1" };
const _hoisted_7 = { class: "mini-stat-label" };
const _hoisted_8 = { class: "mini-stat-value mini-stat-green" };
const _hoisted_9 = { class: "flex items-center gap-1 mb-1" };
const _hoisted_10 = { class: "mini-stat-label" };
const _hoisted_11 = { class: "mini-stat-value mini-stat-purple" };
const _hoisted_12 = { class: "flex items-center gap-1 mb-1" };
const _hoisted_13 = { class: "mini-stat-label" };
const _hoisted_14 = { class: "mini-stat-value mini-stat-orange" };
const _hoisted_15 = { style: { "font-weight": "bold" } };
const _hoisted_16 = {
	class: "ml10",
	style: {
		"width": "calc(100% - 20px)",
		"flex": "1",
		"overflow": "hidden",
		"display": "flex",
		"flex-direction": "column"
	}
};
const _hoisted_17 = { class: "flex justify-between items-center mb-3" };
const _hoisted_18 = { style: { "font-weight": "bold" } };
const _hoisted_19 = {
	key: 1,
	style: { "color": "var(--el-text-color-placeholder)" }
};
const _hoisted_20 = {
	key: 1,
	style: { "color": "var(--el-text-color-placeholder)" }
};
const _hoisted_21 = { key: 0 };
const _hoisted_22 = {
	key: 1,
	style: { "color": "var(--el-text-color-placeholder)" }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
	const _component_el_date_picker = _resolveComponent("el-date-picker");
	const _component_el_form_item = _resolveComponent("el-form-item");
	const _component_el_tag = _resolveComponent("el-tag");
	const _component_el_form = _resolveComponent("el-form");
	const _component_el_row = _resolveComponent("el-row");
	const _component_el_icon = _resolveComponent("el-icon");
	const _component_el_card = _resolveComponent("el-card");
	const _component_el_col = _resolveComponent("el-col");
	const _component_right_toolbar = _resolveComponent("right-toolbar");
	const _component_el_table_column = _resolveComponent("el-table-column");
	const _component_el_table = _resolveComponent("el-table");
	const _component_pagination = _resolveComponent("pagination");
	const _directive_loading = _resolveDirective("loading");
	return _openBlock(), _createElementBlock("div", _hoisted_1, [_createElementVNode("div", _hoisted_2, [
		_createCommentVNode(" å·¥ä½æ¥æéæ© (å¡«æ¥å¤©æ°éå¶: ä»å¤©åå¾å backfillDays å¤©å) "),
		_createVNode(_component_el_row, {
			class: "ml10 mb8",
			align: "middle"
		}, {
			default: _withCtx(() => [_createVNode(_component_el_form, { inline: true }, {
				default: _withCtx(() => [_createVNode(_component_el_form_item, { label: $setup.t("timesheetBoard.workDate") }, {
					default: _withCtx(() => [_createVNode(_component_el_date_picker, {
						"disabled-date": $setup.disabledDate,
						format: "YYYY-MM-DD",
						style: { "width": "170px" },
						type: "date",
						"value-format": "YYYY-MM-DD",
						modelValue: $setup.workDate,
						"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $setup.workDate = $event)
					}, {
						"date-cell": _withCtx(({ data }) => [_createElementVNode(
							"span",
							{ class: _normalizeClass($setup.dateCellClass(data)) },
							_toDisplayString(data.day),
							3
							/* TEXT, CLASS */
						)]),
						_: 1
					}, 8, ["modelValue"])]),
					_: 1
				}, 8, ["label"]), _createVNode(_component_el_form_item, null, {
					default: _withCtx(() => [_createVNode(_component_el_tag, { type: "info" }, {
						default: _withCtx(() => [_createTextVNode(
							_toDisplayString($setup.t("timesheetBoard.backfillLimitTip", { days: $setup.backfillDays })),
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
		_createCommentVNode(" ç»è®¡å¡ç(å·¦) + æåº¦æ±ç¶å¾(å³) é«åº¦ä¸è¶è¿38% "),
		_createVNode(_component_el_row, {
			gutter: 12,
			class: "ml10 mb8",
			style: {
				"width": "calc(100% - 20px)",
				"max-height": "38vh"
			}
		}, {
			default: _withCtx(() => [
				_createCommentVNode(" å·¦ä¾§: 2x2 å°å¡ç (ä¸å³ä¾§å¾è¡¨ç­é«) "),
				_createVNode(_component_el_col, {
					span: 7,
					style: {
						"display": "flex",
						"flex-direction": "column"
					}
				}, {
					default: _withCtx(() => [_createVNode(_component_el_row, {
						gutter: 8,
						style: { "flex": "1" },
						class: "mb-2"
					}, {
						default: _withCtx(() => [_createVNode(_component_el_col, {
							span: 12,
							style: { "height": "100%" }
						}, {
							default: _withCtx(() => [_createVNode(_component_el_card, {
								shadow: "never",
								class: "mini-stat-card h-full"
							}, {
								default: _withCtx(() => [_createElementVNode("div", _hoisted_3, [_createVNode(_component_el_icon, {
									size: 14,
									class: "stat-icon-blue"
								}, {
									default: _withCtx(() => [_createVNode($setup["Timer"])]),
									_: 1
								}), _createElementVNode(
									"span",
									_hoisted_4,
									_toDisplayString($setup.t("timesheetBoard.dayHours")),
									1
									/* TEXT */
								)]), _createElementVNode(
									"div",
									_hoisted_5,
									_toDisplayString($setup.dayTotalHours.toFixed(1)),
									1
									/* TEXT */
								)]),
								_: 1
							})]),
							_: 1
						}), _createVNode(_component_el_col, {
							span: 12,
							style: { "height": "100%" }
						}, {
							default: _withCtx(() => [_createVNode(_component_el_card, {
								shadow: "never",
								class: "mini-stat-card h-full"
							}, {
								default: _withCtx(() => [_createElementVNode("div", _hoisted_6, [_createVNode(_component_el_icon, {
									size: 14,
									class: "stat-icon-green"
								}, {
									default: _withCtx(() => [_createVNode($setup["Document"])]),
									_: 1
								}), _createElementVNode(
									"span",
									_hoisted_7,
									_toDisplayString($setup.t("timesheetBoard.dayRecordCount")),
									1
									/* TEXT */
								)]), _createElementVNode(
									"div",
									_hoisted_8,
									_toDisplayString($setup.dayRecords.length),
									1
									/* TEXT */
								)]),
								_: 1
							})]),
							_: 1
						})]),
						_: 1
					}), _createVNode(_component_el_row, {
						gutter: 8,
						style: { "flex": "1" }
					}, {
						default: _withCtx(() => [_createVNode(_component_el_col, {
							span: 12,
							style: { "height": "100%" }
						}, {
							default: _withCtx(() => [_createVNode(_component_el_card, {
								shadow: "never",
								class: "mini-stat-card h-full"
							}, {
								default: _withCtx(() => [_createElementVNode("div", _hoisted_9, [_createVNode(_component_el_icon, {
									size: 14,
									class: "stat-icon-purple"
								}, {
									default: _withCtx(() => [_createVNode($setup["Calendar"])]),
									_: 1
								}), _createElementVNode(
									"span",
									_hoisted_10,
									_toDisplayString($setup.t("timesheetBoard.weekHours")),
									1
									/* TEXT */
								)]), _createElementVNode(
									"div",
									_hoisted_11,
									_toDisplayString($setup.weekTotalHours.toFixed(1)) + " / " + _toDisplayString($setup.weekApprovedHours.toFixed(1)),
									1
									/* TEXT */
								)]),
								_: 1
							})]),
							_: 1
						}), _createVNode(_component_el_col, {
							span: 12,
							style: { "height": "100%" }
						}, {
							default: _withCtx(() => [_createVNode(_component_el_card, {
								shadow: "never",
								class: "mini-stat-card h-full"
							}, {
								default: _withCtx(() => [_createElementVNode("div", _hoisted_12, [_createVNode(_component_el_icon, {
									size: 14,
									class: "stat-icon-orange"
								}, {
									default: _withCtx(() => [_createVNode($setup["TrendCharts"])]),
									_: 1
								}), _createElementVNode(
									"span",
									_hoisted_13,
									_toDisplayString($setup.t("timesheetBoard.monthHours")),
									1
									/* TEXT */
								)]), _createElementVNode(
									"div",
									_hoisted_14,
									_toDisplayString($setup.monthTotalHours.toFixed(1)) + " / " + _toDisplayString($setup.monthApprovedHours.toFixed(1)),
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
				_createCommentVNode(" å³ä¾§: å å æ±ç¶å¾ "),
				_createVNode(_component_el_col, { span: 17 }, {
					default: _withCtx(() => [_createVNode(_component_el_card, {
						shadow: "never",
						class: "chart-card h-full"
					}, {
						header: _withCtx(() => [_createElementVNode(
							"span",
							_hoisted_15,
							_toDisplayString($setup.t("timesheetBoard.chartTitle")),
							1
							/* TEXT */
						)]),
						default: _withCtx(() => [_createVNode($setup["VChart"], {
							class: "w-full",
							style: { "height": "220px" },
							option: $setup.chartOption,
							autoresize: ""
						}, null, 8, ["option"])]),
						_: 1
					})]),
					_: 1
				})
			]),
			_: 1
		}),
		_createCommentVNode(" æçä»»å¡: è¡¨æ ¼å¯æ»å¨ï¼åé¡µåºå®åºé¨ (åªè¯»çæ¿) "),
		_createElementVNode("div", _hoisted_16, [
			_createElementVNode("div", _hoisted_17, [_createElementVNode(
				"span",
				_hoisted_18,
				_toDisplayString($setup.t("timesheetBoard.myTasks")),
				1
				/* TEXT */
			), _createVNode(_component_right_toolbar, {
				onQueryTable: $setup.loadTasks,
				search: false
			})]),
			_withDirectives((_openBlock(), _createBlock(_component_el_table, {
				data: $setup.paginatedTaskList,
				"cell-style": $setup.tableStyle.cellStyle,
				"header-cell-style": $setup.tableStyle.headerCellStyle,
				"row-key": "id",
				style: { "width": "100%" },
				height: "100%",
				"empty-text": $setup.t("common.noData"),
				border: ""
			}, {
				default: _withCtx(() => [
					_createVNode(_component_el_table_column, {
						label: $setup.t("timesheetBoard.index"),
						type: "index",
						width: "55",
						align: "center"
					}, null, 8, ["label"]),
					_createVNode(_component_el_table_column, {
						label: $setup.t("timesheetBoard.approvalStatus"),
						width: "100",
						align: "center"
					}, {
						default: _withCtx((scope) => [$setup.taskDayStatus(scope.row.id) ? (_openBlock(), _createBlock(_component_el_tag, {
							key: 0,
							type: $setup.timesheetStatusTag($setup.taskDayStatus(scope.row.id)),
							size: "small"
						}, {
							default: _withCtx(() => [_createTextVNode(
								_toDisplayString($setup.timesheetStatusLabel($setup.taskDayStatus(scope.row.id))),
								1
								/* TEXT */
							)]),
							_: 2
						}, 1032, ["type"])) : (_openBlock(), _createElementBlock("span", _hoisted_19, "-"))]),
						_: 1
					}, 8, ["label"]),
					_createVNode(_component_el_table_column, {
						label: $setup.t("timesheetBoard.projectName"),
						prop: "projectName",
						"min-width": "100",
						"show-overflow-tooltip": ""
					}, null, 8, ["label"]),
					_createVNode(_component_el_table_column, {
						label: $setup.t("timesheetBoard.taskName"),
						prop: "taskName",
						"min-width": "140",
						"show-overflow-tooltip": ""
					}, null, 8, ["label"]),
					_createVNode(_component_el_table_column, {
						label: $setup.t("timesheetBoard.taskStatus"),
						width: "100",
						align: "center"
					}, {
						default: _withCtx((scope) => [_createVNode(_component_el_tag, { type: $setup.taskStatusTag(scope.row.status) }, {
							default: _withCtx(() => [_createTextVNode(
								_toDisplayString($setup.taskStatusLabel(scope.row.status)),
								1
								/* TEXT */
							)]),
							_: 2
						}, 1032, ["type"])]),
						_: 1
					}, 8, ["label"]),
					_createVNode(_component_el_table_column, {
						label: $setup.t("timesheetBoard.planStartDate"),
						prop: "startDate",
						width: "120",
						align: "center"
					}, {
						default: _withCtx((scope) => [_createTextVNode(
							_toDisplayString(scope.row.startDate ?? "-"),
							1
							/* TEXT */
						)]),
						_: 1
					}, 8, ["label"]),
					_createVNode(_component_el_table_column, {
						label: $setup.t("timesheetBoard.planEndDate"),
						prop: "endDate",
						width: "120",
						align: "center"
					}, {
						default: _withCtx((scope) => [_createTextVNode(
							_toDisplayString(scope.row.endDate ?? "-"),
							1
							/* TEXT */
						)]),
						_: 1
					}, 8, ["label"]),
					_createVNode(_component_el_table_column, {
						label: $setup.t("timesheetBoard.planDuration"),
						prop: "planDuration",
						width: "110",
						align: "center"
					}, {
						default: _withCtx((scope) => [_createTextVNode(
							_toDisplayString(scope.row.planDuration ?? "-"),
							1
							/* TEXT */
						)]),
						_: 1
					}, 8, ["label"]),
					_createVNode(_component_el_table_column, {
						label: $setup.t("timesheetBoard.filledHours"),
						width: "130",
						align: "center"
					}, {
						default: _withCtx((scope) => [_createElementVNode(
							"span",
							{ style: _normalizeStyle($setup.overFilled(scope.row) ? "color:#f56c6c;font-weight:bold" : "") },
							_toDisplayString(scope.row.filledHours ?? 0) + _toDisplayString(scope.row.planDuration != null ? " / " + scope.row.planDuration : ""),
							5
							/* TEXT, STYLE */
						)]),
						_: 1
					}, 8, ["label"]),
					_createVNode(_component_el_table_column, {
						label: $setup.t("timesheetBoard.todayFilled"),
						width: "110",
						align: "center"
					}, {
						default: _withCtx((scope) => [$setup.taskDayHours(scope.row.id) > 0 ? (_openBlock(), _createBlock(
							_component_el_tag,
							{
								key: 0,
								type: "success"
							},
							{
								default: _withCtx(() => [_createTextVNode(
									_toDisplayString($setup.taskDayHours(scope.row.id)),
									1
									/* TEXT */
								)]),
								_: 2
							},
							1024
							/* DYNAMIC_SLOTS */
						)) : (_openBlock(), _createElementBlock("span", _hoisted_20, "-"))]),
						_: 1
					}, 8, ["label"]),
					_createVNode(_component_el_table_column, {
						label: $setup.t("timesheetBoard.workDesc"),
						"min-width": "160",
						"show-overflow-tooltip": ""
					}, {
						default: _withCtx((scope) => [$setup.taskDayDesc(scope.row.id) ? (_openBlock(), _createElementBlock(
							"span",
							_hoisted_21,
							_toDisplayString($setup.taskDayDesc(scope.row.id)),
							1
							/* TEXT */
						)) : (_openBlock(), _createElementBlock("span", _hoisted_22, "-"))]),
						_: 1
					}, 8, ["label"])
				]),
				_: 1
			}, 8, [
				"data",
				"cell-style",
				"header-cell-style",
				"empty-text"
			])), [[_directive_loading, $setup.taskLoading]]),
			_withDirectives(_createVNode(_component_pagination, {
				current: $setup.queryParams.page,
				size: $setup.queryParams.limit,
				total: $setup.filteredTaskList.length,
				onCurrentChange: $setup.onPageChange,
				onSizeChange: $setup.onSizeChange
			}, null, 8, [
				"current",
				"size",
				"total"
			]), [[_vShow, $setup.filteredTaskList.length > 0]])
		])
	])]);
}
import "/src/views/project/timesheet-board/index.vue?vue&type=style&index=0&scoped=654cc51d&lang.css";
_sfc_main.__hmrId = "654cc51d";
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
	["__scopeId", "data-v-654cc51d"],
	["__file", "D:/pigx-project/refactor-ui/src/views/project/timesheet-board/index.vue"]
]);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJtYXBwaW5ncyI6IjtBQThKQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7Ozs7Ozs7OztFQUVBO0dBQUE7R0FBQTtHQUFBO0dBQUE7R0FBQTtHQUFBO0dBQUE7RUFBQTtFQUVBOztFQUdBO0dBQUE7R0FBQTtFQUFBO0VBRUE7R0FDQTtFQUNBO0VBRUE7R0FDQTtHQUNBO0VBQ0E7O0VBR0E7R0FDQTtHQUNBO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7R0FDQTtFQUNBOztFQUdBO0dBQ0E7O0lBRUE7SUFDQTtHQUNBOztHQUVBO0VBQ0E7O0VBR0E7R0FDQTtHQUNBO0dBQ0E7RUFDQTtFQUVBO0dBQ0E7R0FDQTtFQUNBO0VBRUEsdUJBQ0E7O0VBR0E7RUFDQTtFQUVBOztHQUVBO0dBQ0E7R0FDQTtFQUNBOzs7OztFQU1BO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7R0FDQTs7SUFFQTtHQUNBO0dBQ0E7O0lBRUE7R0FDQTs7R0FFQTtFQUNBOztFQUdBO0VBQ0E7RUFFQTtHQUNBO0dBQ0E7SUFDQTtJQUNBO0dBQ0E7SUFDQTtHQUNBO0lBQ0E7R0FDQTtFQUNBOztFQUdBOztFQUdBO0dBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7R0FDQTtHQUNBO0VBQ0E7RUFFQTtHQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0dBQ0E7R0FDQTtFQUNBOztFQUdBO0VBRUE7R0FDQTtJQUNBO0lBQ0E7SUFDQTtHQUNBO0lBQ0E7R0FDQTtFQUNBO0VBRUE7R0FDQTtJQUFBO0lBQUE7SUFBQTtHQUFBO0VBQ0E7RUFFQTtHQUNBO0VBQ0E7O0VBR0E7O0VBR0E7RUFDQTs7RUFHQTtHQUNBO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7R0FDQTtHQUNBLDBCQUNBO0lBQ0E7SUFDQTtHQUNBLEdBQ0E7RUFDQTtFQUVBO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7R0FDQTtHQUNBO0dBQ0EsMEJBQ0E7SUFDQTtJQUNBO0dBQ0EsR0FDQTtFQUNBOztFQUdBLDBDQUNBLG1CQUNBLHVDQUNBLHFEQUNBOztFQUdBLGlDQUNBLGlCQUNBLHNEQUNBOztFQUdBLGdDQUNBLGlCQUNBLG9FQUNBLHVCQUNBOztFQUdBO0dBQ0E7R0FDQTtFQUNBOztFQUdBO0dBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtHQUNBO0dBQ0E7RUFDQTtFQUVBO0dBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtHQUNBO0dBQ0E7RUFDQTs7RUFHQTtHQUNBO0dBQ0E7RUFDQTtFQUVBO0dBQ0E7R0FDQTtFQUNBOztFQUdBO0dBQ0E7R0FDQTtFQUNBOztFQUdBO0dBQ0E7R0FDQTtHQUNBO0dBQ0E7R0FDQTtHQUNBO0dBRUE7SUFDQTtJQUNBO0tBQ0E7S0FDQTtLQUNBO01BQ0E7S0FDQTtNQUNBO0tBQ0E7TUFDQTtLQUNBO01BQ0E7S0FDQTtJQUNBO0dBQ0E7R0FFQTtJQUFBO0lBQUE7SUFBQTtJQUFBO0dBQUE7RUFDQTtFQUVBOztHQUVBOztHQUdBO0lBQ0E7S0FDQTtNQUNBO09BQ0E7T0FDQTtRQUNBO1FBQ0E7UUFDQTtPQUNBO01BQ0E7S0FDQTtLQUNBO0lBQ0E7R0FDQTs7R0FHQTtJQUNBO0tBQ0E7TUFDQTtNQUNBO09BQ0E7T0FDQTtPQUNBO01BQ0E7S0FDQTtJQUNBO0lBQ0E7R0FDQTtHQUVBO0lBQ0E7S0FDQTtLQUNBO0tBQ0E7TUFDQTtNQUNBO01BQ0E7T0FDQTtRQUNBO1FBQ0E7T0FDQTtNQUNBO01BQ0E7TUFDQTtLQUNBO0lBQ0E7SUFDQTtLQUNBO01BQ0E7T0FBQTtPQUFBO01BQUE7TUFDQTtPQUFBO09BQUE7TUFBQTtNQUNBO09BQUE7T0FBQTtNQUFBO01BQ0E7T0FBQTtPQUFBO01BQUE7S0FDQTtLQUNBO0tBQ0E7S0FDQTtLQUNBO0lBQ0E7SUFDQTtLQUFBO0tBQUE7S0FBQTtLQUFBO0tBQUE7SUFBQTtJQUNBLFdBQ0E7S0FDQTtLQUNBO0tBQ0E7S0FDQTtLQUNBO0tBQ0E7S0FDQTtLQUNBO0tBQ0E7SUFDQSxDQUNBO0lBQ0E7S0FDQTtLQUNBO0tBQ0E7SUFDQTtJQUNBO0tBQ0E7S0FDQTtLQUNBO0lBQ0E7SUFDQTtLQUNBO01BQ0E7TUFDQTtNQUNBO01BQ0E7TUFDQTtNQUNBO0tBQ0E7S0FDQTtNQUNBO01BQ0E7TUFDQTtNQUNBO01BQ0E7TUFDQTtLQUNBO0tBQ0E7TUFDQTtNQUNBO01BQ0E7TUFDQTtNQUNBO01BQ0E7S0FDQTtLQUNBO01BQ0E7TUFDQTtNQUNBO01BQ0E7TUFDQTtNQUNBO0tBQ0E7SUFDQTtHQUNBO0VBQ0E7O0VBR0E7R0FDQTtJQUNBO0dBQ0E7RUFDQTtFQUVBO0dBQ0E7RUFDQTs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7cUJBMWtCQTtxQkFDQTtxQkErQkE7cUJBRUE7cUJBRUE7cUJBS0E7cUJBRUE7cUJBRUE7cUJBT0E7c0JBRUE7c0JBRUE7c0JBS0E7c0JBRUE7c0JBRUE7c0JBU0E7O0NBUUE7Q0FBQTtFQUFBO0VBQUE7RUFBQTtFQUFBO0VBQUE7Q0FBQTs7c0JBQ0E7c0JBQ0E7OztDQW9CQTs7OztDQTZCQTs7Ozs7Q0FNQTs7Ozs7Ozs7Ozs7Ozs7OztzQkEzSUEsb0JBeUpBLE9BekpBLFlBeUpBLENBeEpBLG9CQXVKQSxPQXZKQSxZQXVKQTtFQXRKQTtFQUNBLGFBb0JBO0dBcEJBO0dBQUE7OzJCQW1CQSxDQWxCQSxhQWtCQSxzQkFsQkE7NEJBY0EsQ0FiQSxhQWFBLDJCQWJBOzZCQVlBLENBWEEsYUFXQTtNQVZBO01BQ0E7TUFDQTtNQUNBO01BQ0E7a0JBQ0E7bUVBQUE7O01BRUEsdUJBQ0EsRUFEQSxZQUNBO09BQUE7T0FBQTt3QkFBQTtPQUFBOztNQUFBOzs7O3NCQUlBLGFBRUE7NkJBREE7OEJBQUE7d0JBQUE7T0FBQTs7TUFBQTs7Ozs7Ozs7O0VBS0E7RUFDQSxhQXFEQTtHQXJEQTtHQUFBO0dBQUE7SUFBQTtJQUFBO0dBQUE7OzJCQUNBO0lBQUE7SUFDQSxhQXlDQTtLQXpDQTtLQUFBO01BQUE7TUFBQTtLQUFBOzs2QkFvQkEsQ0FuQkEsYUFtQkE7TUFuQkE7TUFBQTtNQUFBOzs4QkFTQSxDQVJBLGFBUUE7T0FSQTtPQUFBOzsrQkFPQSxDQU5BLGFBTUE7UUFOQTtRQUFBOztnQ0FJQSxDQUhBLG9CQUdBLE9BSEEsWUFHQSxDQUZBO1NBQUE7U0FBQTs7aUNBQUE7O1lBQ0E7U0FBQTtTQUFBO1NBQUE7U0FBQTs7UUFBQSxLQUVBO1NBQUE7U0FBQTtTQUFBO1NBQUE7O1FBQUE7Ozs7VUFHQSxhQVFBO09BUkE7T0FBQTs7K0JBT0EsQ0FOQSxhQU1BO1FBTkE7UUFBQTs7Z0NBSUEsQ0FIQSxvQkFHQSxPQUhBLFlBR0EsQ0FGQTtTQUFBO1NBQUE7O2lDQUFBOztZQUNBO1NBQUE7U0FBQTtTQUFBO1NBQUE7O1FBQUEsS0FFQTtTQUFBO1NBQUE7U0FBQTtTQUFBOztRQUFBOzs7Ozs7U0FJQSxhQW1CQTtNQW5CQTtNQUFBOzs4QkFTQSxDQVJBLGFBUUE7T0FSQTtPQUFBOzsrQkFPQSxDQU5BLGFBTUE7UUFOQTtRQUFBOztnQ0FJQSxDQUhBLG9CQUdBLE9BSEEsWUFHQSxDQUZBO1NBQUE7U0FBQTs7aUNBQUE7O1lBQ0E7U0FBQTtTQUFBO1NBQUE7U0FBQTs7UUFBQSxLQUVBO1NBQUE7U0FBQTtTQUFBO1NBQUE7O1FBQUE7Ozs7VUFHQSxhQVFBO09BUkE7T0FBQTs7K0JBT0EsQ0FOQSxhQU1BO1FBTkE7UUFBQTs7Z0NBSUEsQ0FIQSxvQkFHQSxPQUhBLGFBR0EsQ0FGQTtTQUFBO1NBQUE7O2lDQUFBOztZQUNBO1NBQUE7U0FBQTtTQUFBO1NBQUE7O1FBQUEsS0FFQTtTQUFBO1NBQUE7U0FBQTtTQUFBOztRQUFBOzs7Ozs7Ozs7SUFLQTtJQUNBLGFBT0EscUJBUEE7NkJBTUEsQ0FMQSxhQUtBO01BTEE7TUFBQTs7TUFDQSx1QkFDQTtPQUFBO09BQUE7T0FBQTtPQUFBOztNQUFBOzhCQUVBO09BQUE7T0FBQTtPQUFBO09BQUE7Ozs7Ozs7OztFQUtBO0VBQ0Esb0JBcUVBLE9BckVBLGFBcUVBO0dBcEVBLG9CQUdBLE9BSEEsYUFHQSxDQUZBO0lBQUE7SUFBQTtJQUFBO0lBQUE7O0dBQUEsR0FDQTtJQUFBO0lBQUE7O2tDQUVBLGFBdURBO0lBdERBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUVBO0lBQ0E7OzRCQUVBO0tBQUE7TUFBQTtNQUFBO01BQUE7TUFBQTs7S0FDQSxhQU9BO01BUEE7TUFBQTtNQUFBOztNQUNBLG1CQUNBLFVBREEsQ0FDQSxpRUFFQTs7T0FGQTtPQUFBOzsrQkFDQTt5QkFBQTtRQUFBOztPQUFBOzsyQ0FFQTs7O0tBR0E7TUFBQTtNQUFBO01BQUE7TUFBQTs7S0FDQTtNQUFBO01BQUE7TUFBQTtNQUFBOztLQUNBLGFBSUE7TUFKQTtNQUFBO01BQUE7O01BQ0EsbUJBQ0EsVUFEQSxDQUNBOytCQUFBO3lCQUFBO1FBQUE7O09BQUE7Ozs7O0tBR0EsYUFFQTtNQUZBO01BQUE7TUFBQTtNQUFBOztNQUNBO3dCQUFBO09BQUE7O01BQUE7OztLQUVBLGFBRUE7TUFGQTtNQUFBO01BQUE7TUFBQTs7TUFDQTt3QkFBQTtPQUFBOztNQUFBOzs7S0FFQSxhQUVBO01BRkE7TUFBQTtNQUFBO01BQUE7O01BQ0E7d0JBQUE7T0FBQTs7TUFBQTs7O0tBRUEsYUFNQTtNQU5BO01BQUE7TUFBQTs7TUFDQSxtQkFHQSxVQUhBLENBQ0E7T0FFQTtPQUFBLEVBRkE7d0JBQ0E7T0FBQTs7TUFBQTs7O0tBSUEsYUFLQTtNQUxBO01BQUE7TUFBQTs7TUFDQSxtQkFEQSxVQUNBLENBQ0E7T0FBQTtPQUFBOztRQUFBOzs7Z0NBQUE7MEJBQUE7U0FBQTs7UUFBQTs7Ozs7MEJBQ0E7OztLQUdBLGFBS0E7TUFMQTtNQUFBO01BQUE7O01BQ0EsbUJBREEsVUFDQSxDQUNBO09BQUE7T0FBQTtPQUFBO09BQUE7O01BQUEsb0JBQ0E7Ozs7Ozs7Ozs7OEJBN0NBO21CQWlEQSxhQU9BO0lBTEE7SUFDQTtJQUNBO0lBQ0E7SUFDQTs7Ozs7aUJBTEEiLCJuYW1lcyI6W10sImlnbm9yZUxpc3QiOltdLCJzb3VyY2VzIjpbImluZGV4LnZ1ZSJdLCJzb3VyY2VzQ29udGVudCI6WyI8dGVtcGxhdGU+XHJcblx0PGRpdiBjbGFzcz1cImxheW91dC1wYWRkaW5nXCI+XHJcblx0XHQ8ZGl2IGNsYXNzPVwibGF5b3V0LXBhZGRpbmctYXV0byBsYXlvdXQtcGFkZGluZy12aWV3XCI+XHJcblx0XHRcdDwhLS0g5bel5L2c5pel5pyf6YCJ5oupICjloavmiqXlpKnmlbDpmZDliLY6IOS7iuWkqeWPiuW+gOWJjSBiYWNrZmlsbERheXMg5aSp5YaFKSAtLT5cclxuXHRcdFx0PGVsLXJvdyBjbGFzcz1cIm1sMTAgbWI4XCIgYWxpZ249XCJtaWRkbGVcIj5cclxuXHRcdFx0XHQ8ZWwtZm9ybSA6aW5saW5lPVwidHJ1ZVwiPlxyXG5cdFx0XHRcdFx0PGVsLWZvcm0taXRlbSA6bGFiZWw9XCJ0KCd0aW1lc2hlZXRCb2FyZC53b3JrRGF0ZScpXCI+XHJcblx0XHRcdFx0XHRcdDxlbC1kYXRlLXBpY2tlclxyXG5cdFx0XHRcdFx0XHRcdDpkaXNhYmxlZC1kYXRlPVwiZGlzYWJsZWREYXRlXCJcclxuXHRcdFx0XHRcdFx0XHRmb3JtYXQ9XCJZWVlZLU1NLUREXCJcclxuXHRcdFx0XHRcdFx0XHRzdHlsZT1cIndpZHRoOiAxNzBweFwiXHJcblx0XHRcdFx0XHRcdFx0dHlwZT1cImRhdGVcIlxyXG5cdFx0XHRcdFx0XHRcdHZhbHVlLWZvcm1hdD1cIllZWVktTU0tRERcIlxyXG5cdFx0XHRcdFx0XHRcdHYtbW9kZWw9XCJ3b3JrRGF0ZVwiXHJcblx0XHRcdFx0XHRcdD5cclxuXHRcdFx0XHRcdFx0XHQ8dGVtcGxhdGUgI2RhdGUtY2VsbD1cInsgZGF0YSB9XCI+XHJcblx0XHRcdFx0XHRcdFx0XHQ8c3BhbiA6Y2xhc3M9XCJkYXRlQ2VsbENsYXNzKGRhdGEpXCI+e3sgZGF0YS5kYXkgfX08L3NwYW4+XHJcblx0XHRcdFx0XHRcdFx0PC90ZW1wbGF0ZT5cclxuXHRcdFx0XHRcdFx0PC9lbC1kYXRlLXBpY2tlcj5cclxuXHRcdFx0XHRcdDwvZWwtZm9ybS1pdGVtPlxyXG5cdFx0XHRcdFx0PGVsLWZvcm0taXRlbT5cclxuXHRcdFx0XHRcdFx0PGVsLXRhZyB0eXBlPVwiaW5mb1wiPnt7IHQoJ3RpbWVzaGVldEJvYXJkLmJhY2tmaWxsTGltaXRUaXAnLCB7IGRheXM6IGJhY2tmaWxsRGF5cyB9KSB9fTwvZWwtdGFnPlxyXG5cdFx0XHRcdFx0PC9lbC1mb3JtLWl0ZW0+XHJcblx0XHRcdFx0PC9lbC1mb3JtPlxyXG5cdFx0XHQ8L2VsLXJvdz5cclxuXHJcblx0XHRcdDwhLS0g57uf6K6h5Y2h54mHKOW3pikgKyDmnIjluqbmn7Hnirblm74o5Y+zKSDpq5jluqbkuI3otoXov4czOCUgLS0+XHJcblx0XHRcdDxlbC1yb3cgOmd1dHRlcj1cIjEyXCIgY2xhc3M9XCJtbDEwIG1iOFwiIHN0eWxlPVwid2lkdGg6IGNhbGMoMTAwJSAtIDIwcHgpO21heC1oZWlnaHQ6IDM4dmhcIj5cclxuXHRcdFx0XHQ8IS0tIOW3puS+pzogMngyIOWwj+WNoeeJhyAo5LiO5Y+z5L6n5Zu+6KGo562J6auYKSAtLT5cclxuXHRcdFx0XHQ8ZWwtY29sIDpzcGFuPVwiN1wiIHN0eWxlPVwiZGlzcGxheTogZmxleDsgZmxleC1kaXJlY3Rpb246IGNvbHVtblwiPlxyXG5cdFx0XHRcdFx0PGVsLXJvdyA6Z3V0dGVyPVwiOFwiIHN0eWxlPVwiZmxleDogMVwiIGNsYXNzPVwibWItMlwiPlxyXG5cdFx0XHRcdFx0XHQ8ZWwtY29sIDpzcGFuPVwiMTJcIiBzdHlsZT1cImhlaWdodDogMTAwJVwiPlxyXG5cdFx0XHRcdFx0XHRcdDxlbC1jYXJkIHNoYWRvdz1cIm5ldmVyXCIgY2xhc3M9XCJtaW5pLXN0YXQtY2FyZCBoLWZ1bGxcIj5cclxuXHRcdFx0XHRcdFx0XHRcdDxkaXYgY2xhc3M9XCJmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMSBtYi0xXCI+XHJcblx0XHRcdFx0XHRcdFx0XHRcdDxlbC1pY29uIDpzaXplPVwiMTRcIiBjbGFzcz1cInN0YXQtaWNvbi1ibHVlXCI+PFRpbWVyIC8+PC9lbC1pY29uPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHQ8c3BhbiBjbGFzcz1cIm1pbmktc3RhdC1sYWJlbFwiPnt7IHQoJ3RpbWVzaGVldEJvYXJkLmRheUhvdXJzJykgfX08L3NwYW4+XHJcblx0XHRcdFx0XHRcdFx0XHQ8L2Rpdj5cclxuXHRcdFx0XHRcdFx0XHRcdDxkaXYgY2xhc3M9XCJtaW5pLXN0YXQtdmFsdWUgbWluaS1zdGF0LWJsdWVcIj57eyBkYXlUb3RhbEhvdXJzLnRvRml4ZWQoMSkgfX08L2Rpdj5cclxuXHRcdFx0XHRcdFx0XHQ8L2VsLWNhcmQ+XHJcblx0XHRcdFx0XHRcdDwvZWwtY29sPlxyXG5cdFx0XHRcdFx0XHQ8ZWwtY29sIDpzcGFuPVwiMTJcIiBzdHlsZT1cImhlaWdodDogMTAwJVwiPlxyXG5cdFx0XHRcdFx0XHRcdDxlbC1jYXJkIHNoYWRvdz1cIm5ldmVyXCIgY2xhc3M9XCJtaW5pLXN0YXQtY2FyZCBoLWZ1bGxcIj5cclxuXHRcdFx0XHRcdFx0XHRcdDxkaXYgY2xhc3M9XCJmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMSBtYi0xXCI+XHJcblx0XHRcdFx0XHRcdFx0XHRcdDxlbC1pY29uIDpzaXplPVwiMTRcIiBjbGFzcz1cInN0YXQtaWNvbi1ncmVlblwiPjxEb2N1bWVudCAvPjwvZWwtaWNvbj5cclxuXHRcdFx0XHRcdFx0XHRcdFx0PHNwYW4gY2xhc3M9XCJtaW5pLXN0YXQtbGFiZWxcIj57eyB0KCd0aW1lc2hlZXRCb2FyZC5kYXlSZWNvcmRDb3VudCcpIH19PC9zcGFuPlxyXG5cdFx0XHRcdFx0XHRcdFx0PC9kaXY+XHJcblx0XHRcdFx0XHRcdFx0XHQ8ZGl2IGNsYXNzPVwibWluaS1zdGF0LXZhbHVlIG1pbmktc3RhdC1ncmVlblwiPnt7IGRheVJlY29yZHMubGVuZ3RoIH19PC9kaXY+XHJcblx0XHRcdFx0XHRcdFx0PC9lbC1jYXJkPlxyXG5cdFx0XHRcdFx0XHQ8L2VsLWNvbD5cclxuXHRcdFx0XHRcdDwvZWwtcm93PlxyXG5cdFx0XHRcdFx0PGVsLXJvdyA6Z3V0dGVyPVwiOFwiIHN0eWxlPVwiZmxleDogMVwiPlxyXG5cdFx0XHRcdFx0XHQ8ZWwtY29sIDpzcGFuPVwiMTJcIiBzdHlsZT1cImhlaWdodDogMTAwJVwiPlxyXG5cdFx0XHRcdFx0XHRcdDxlbC1jYXJkIHNoYWRvdz1cIm5ldmVyXCIgY2xhc3M9XCJtaW5pLXN0YXQtY2FyZCBoLWZ1bGxcIj5cclxuXHRcdFx0XHRcdFx0XHRcdDxkaXYgY2xhc3M9XCJmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMSBtYi0xXCI+XHJcblx0XHRcdFx0XHRcdFx0XHRcdDxlbC1pY29uIDpzaXplPVwiMTRcIiBjbGFzcz1cInN0YXQtaWNvbi1wdXJwbGVcIj48Q2FsZW5kYXIgLz48L2VsLWljb24+XHJcblx0XHRcdFx0XHRcdFx0XHRcdDxzcGFuIGNsYXNzPVwibWluaS1zdGF0LWxhYmVsXCI+e3sgdCgndGltZXNoZWV0Qm9hcmQud2Vla0hvdXJzJykgfX08L3NwYW4+XHJcblx0XHRcdFx0XHRcdFx0XHQ8L2Rpdj5cclxuXHRcdFx0XHRcdFx0XHRcdDxkaXYgY2xhc3M9XCJtaW5pLXN0YXQtdmFsdWUgbWluaS1zdGF0LXB1cnBsZVwiPnt7IHdlZWtUb3RhbEhvdXJzLnRvRml4ZWQoMSkgfX0gLyB7eyB3ZWVrQXBwcm92ZWRIb3Vycy50b0ZpeGVkKDEpIH19PC9kaXY+XHJcblx0XHRcdFx0XHRcdFx0PC9lbC1jYXJkPlxyXG5cdFx0XHRcdFx0XHQ8L2VsLWNvbD5cclxuXHRcdFx0XHRcdFx0PGVsLWNvbCA6c3Bhbj1cIjEyXCIgc3R5bGU9XCJoZWlnaHQ6IDEwMCVcIj5cclxuXHRcdFx0XHRcdFx0XHQ8ZWwtY2FyZCBzaGFkb3c9XCJuZXZlclwiIGNsYXNzPVwibWluaS1zdGF0LWNhcmQgaC1mdWxsXCI+XHJcblx0XHRcdFx0XHRcdFx0XHQ8ZGl2IGNsYXNzPVwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTEgbWItMVwiPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHQ8ZWwtaWNvbiA6c2l6ZT1cIjE0XCIgY2xhc3M9XCJzdGF0LWljb24tb3JhbmdlXCI+PFRyZW5kQ2hhcnRzIC8+PC9lbC1pY29uPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHQ8c3BhbiBjbGFzcz1cIm1pbmktc3RhdC1sYWJlbFwiPnt7IHQoJ3RpbWVzaGVldEJvYXJkLm1vbnRoSG91cnMnKSB9fTwvc3Bhbj5cclxuXHRcdFx0XHRcdFx0XHRcdDwvZGl2PlxyXG5cdFx0XHRcdFx0XHRcdFx0PGRpdiBjbGFzcz1cIm1pbmktc3RhdC12YWx1ZSBtaW5pLXN0YXQtb3JhbmdlXCI+e3sgbW9udGhUb3RhbEhvdXJzLnRvRml4ZWQoMSkgfX0gLyB7eyBtb250aEFwcHJvdmVkSG91cnMudG9GaXhlZCgxKSB9fTwvZGl2PlxyXG5cdFx0XHRcdFx0XHRcdDwvZWwtY2FyZD5cclxuXHRcdFx0XHRcdFx0PC9lbC1jb2w+XHJcblx0XHRcdFx0XHQ8L2VsLXJvdz5cclxuXHRcdFx0XHQ8L2VsLWNvbD5cclxuXHRcdFx0XHQ8IS0tIOWPs+S+pzog5aCG5Y+g5p+x54q25Zu+IC0tPlxyXG5cdFx0XHRcdDxlbC1jb2wgOnNwYW49XCIxN1wiPlxyXG5cdFx0XHRcdFx0PGVsLWNhcmQgc2hhZG93PVwibmV2ZXJcIiBjbGFzcz1cImNoYXJ0LWNhcmQgaC1mdWxsXCI+XHJcblx0XHRcdFx0XHRcdDx0ZW1wbGF0ZSAjaGVhZGVyPlxyXG5cdFx0XHRcdFx0XHRcdDxzcGFuIHN0eWxlPVwiZm9udC13ZWlnaHQ6IGJvbGRcIj57eyB0KCd0aW1lc2hlZXRCb2FyZC5jaGFydFRpdGxlJykgfX08L3NwYW4+XHJcblx0XHRcdFx0XHRcdDwvdGVtcGxhdGU+XHJcblx0XHRcdFx0XHRcdDx2LWNoYXJ0IGNsYXNzPVwidy1mdWxsXCIgc3R5bGU9XCJoZWlnaHQ6IDIyMHB4XCIgOm9wdGlvbj1cImNoYXJ0T3B0aW9uXCIgYXV0b3Jlc2l6ZSAvPlxyXG5cdFx0XHRcdFx0PC9lbC1jYXJkPlxyXG5cdFx0XHRcdDwvZWwtY29sPlxyXG5cdFx0XHQ8L2VsLXJvdz5cclxuXHJcblx0XHRcdDwhLS0g5oiR55qE5Lu75YqhOiDooajmoLzlj6/mu5rliqjvvIzliIbpobXlm7rlrprlupXpg6ggKOWPquivu+eci+advykgLS0+XHJcblx0XHRcdDxkaXYgY2xhc3M9XCJtbDEwXCIgc3R5bGU9XCJ3aWR0aDogY2FsYygxMDAlIC0gMjBweCk7IGZsZXg6IDE7IG92ZXJmbG93OiBoaWRkZW47IGRpc3BsYXk6IGZsZXg7IGZsZXgtZGlyZWN0aW9uOiBjb2x1bW47XCI+XHJcblx0XHRcdFx0PGRpdiBjbGFzcz1cImZsZXgganVzdGlmeS1iZXR3ZWVuIGl0ZW1zLWNlbnRlciBtYi0zXCI+XHJcblx0XHRcdFx0XHQ8c3BhbiBzdHlsZT1cImZvbnQtd2VpZ2h0OiBib2xkXCI+e3sgdCgndGltZXNoZWV0Qm9hcmQubXlUYXNrcycpIH19PC9zcGFuPlxyXG5cdFx0XHRcdFx0PHJpZ2h0LXRvb2xiYXIgQHF1ZXJ5VGFibGU9XCJsb2FkVGFza3NcIiA6c2VhcmNoPVwiZmFsc2VcIiAvPlxyXG5cdFx0XHRcdDwvZGl2PlxyXG5cdFx0XHRcdDxlbC10YWJsZVxyXG5cdFx0XHRcdFx0OmRhdGE9XCJwYWdpbmF0ZWRUYXNrTGlzdFwiXHJcblx0XHRcdFx0XHQ6Y2VsbC1zdHlsZT1cInRhYmxlU3R5bGUuY2VsbFN0eWxlXCJcclxuXHRcdFx0XHRcdDpoZWFkZXItY2VsbC1zdHlsZT1cInRhYmxlU3R5bGUuaGVhZGVyQ2VsbFN0eWxlXCJcclxuXHRcdFx0XHRcdHJvdy1rZXk9XCJpZFwiXHJcblx0XHRcdFx0XHRzdHlsZT1cIndpZHRoOiAxMDAlXCJcclxuXHRcdFx0XHRcdGhlaWdodD1cIjEwMCVcIlxyXG5cdFx0XHRcdFx0di1sb2FkaW5nPVwidGFza0xvYWRpbmdcIlxyXG5cdFx0XHRcdFx0OmVtcHR5LXRleHQ9XCJ0KCdjb21tb24ubm9EYXRhJylcIlxyXG5cdFx0XHRcdFx0Ym9yZGVyXHJcblx0XHRcdFx0PlxyXG5cdFx0XHRcdFx0XHQ8ZWwtdGFibGUtY29sdW1uIDpsYWJlbD1cInQoJ3RpbWVzaGVldEJvYXJkLmluZGV4JylcIiB0eXBlPVwiaW5kZXhcIiB3aWR0aD1cIjU1XCIgYWxpZ249XCJjZW50ZXJcIiAvPlxyXG5cdFx0XHRcdFx0XHQ8ZWwtdGFibGUtY29sdW1uIDpsYWJlbD1cInQoJ3RpbWVzaGVldEJvYXJkLmFwcHJvdmFsU3RhdHVzJylcIiB3aWR0aD1cIjEwMFwiIGFsaWduPVwiY2VudGVyXCI+XHJcblx0XHRcdFx0XHRcdFx0PHRlbXBsYXRlICNkZWZhdWx0PVwic2NvcGVcIj5cclxuXHRcdFx0XHRcdFx0XHRcdDxlbC10YWcgdi1pZj1cInRhc2tEYXlTdGF0dXMoc2NvcGUucm93LmlkKVwiIDp0eXBlPVwidGltZXNoZWV0U3RhdHVzVGFnKHRhc2tEYXlTdGF0dXMoc2NvcGUucm93LmlkKSlcIiBzaXplPVwic21hbGxcIj5cclxuXHRcdFx0XHRcdFx0XHRcdFx0e3sgdGltZXNoZWV0U3RhdHVzTGFiZWwodGFza0RheVN0YXR1cyhzY29wZS5yb3cuaWQpKSB9fVxyXG5cdFx0XHRcdFx0XHRcdFx0PC9lbC10YWc+XHJcblx0XHRcdFx0XHRcdFx0XHQ8c3BhbiB2LWVsc2Ugc3R5bGU9XCJjb2xvcjogdmFyKC0tZWwtdGV4dC1jb2xvci1wbGFjZWhvbGRlcilcIj4tPC9zcGFuPlxyXG5cdFx0XHRcdFx0XHRcdDwvdGVtcGxhdGU+XHJcblx0XHRcdFx0XHRcdDwvZWwtdGFibGUtY29sdW1uPlxyXG5cdFx0XHRcdFx0XHQ8ZWwtdGFibGUtY29sdW1uIDpsYWJlbD1cInQoJ3RpbWVzaGVldEJvYXJkLnByb2plY3ROYW1lJylcIiBwcm9wPVwicHJvamVjdE5hbWVcIiBtaW4td2lkdGg9XCIxMDBcIiBzaG93LW92ZXJmbG93LXRvb2x0aXAgLz5cclxuXHRcdFx0XHRcdFx0PGVsLXRhYmxlLWNvbHVtbiA6bGFiZWw9XCJ0KCd0aW1lc2hlZXRCb2FyZC50YXNrTmFtZScpXCIgcHJvcD1cInRhc2tOYW1lXCIgbWluLXdpZHRoPVwiMTQwXCIgc2hvdy1vdmVyZmxvdy10b29sdGlwIC8+XHJcblx0XHRcdFx0XHRcdDxlbC10YWJsZS1jb2x1bW4gOmxhYmVsPVwidCgndGltZXNoZWV0Qm9hcmQudGFza1N0YXR1cycpXCIgd2lkdGg9XCIxMDBcIiBhbGlnbj1cImNlbnRlclwiPlxyXG5cdFx0XHRcdFx0XHRcdDx0ZW1wbGF0ZSAjZGVmYXVsdD1cInNjb3BlXCI+XHJcblx0XHRcdFx0XHRcdFx0XHQ8ZWwtdGFnIDp0eXBlPVwidGFza1N0YXR1c1RhZyhzY29wZS5yb3cuc3RhdHVzKVwiPnt7IHRhc2tTdGF0dXNMYWJlbChzY29wZS5yb3cuc3RhdHVzKSB9fTwvZWwtdGFnPlxyXG5cdFx0XHRcdFx0XHRcdDwvdGVtcGxhdGU+XHJcblx0XHRcdFx0XHRcdDwvZWwtdGFibGUtY29sdW1uPlxyXG5cdFx0XHRcdFx0XHQ8ZWwtdGFibGUtY29sdW1uIDpsYWJlbD1cInQoJ3RpbWVzaGVldEJvYXJkLnBsYW5TdGFydERhdGUnKVwiIHByb3A9XCJzdGFydERhdGVcIiB3aWR0aD1cIjEyMFwiIGFsaWduPVwiY2VudGVyXCI+XHJcblx0XHRcdFx0XHRcdFx0PHRlbXBsYXRlICNkZWZhdWx0PVwic2NvcGVcIj57eyBzY29wZS5yb3cuc3RhcnREYXRlID8/ICctJyB9fTwvdGVtcGxhdGU+XHJcblx0XHRcdFx0XHRcdDwvZWwtdGFibGUtY29sdW1uPlxyXG5cdFx0XHRcdFx0XHQ8ZWwtdGFibGUtY29sdW1uIDpsYWJlbD1cInQoJ3RpbWVzaGVldEJvYXJkLnBsYW5FbmREYXRlJylcIiBwcm9wPVwiZW5kRGF0ZVwiIHdpZHRoPVwiMTIwXCIgYWxpZ249XCJjZW50ZXJcIj5cclxuXHRcdFx0XHRcdFx0XHQ8dGVtcGxhdGUgI2RlZmF1bHQ9XCJzY29wZVwiPnt7IHNjb3BlLnJvdy5lbmREYXRlID8/ICctJyB9fTwvdGVtcGxhdGU+XHJcblx0XHRcdFx0XHRcdDwvZWwtdGFibGUtY29sdW1uPlxyXG5cdFx0XHRcdFx0XHQ8ZWwtdGFibGUtY29sdW1uIDpsYWJlbD1cInQoJ3RpbWVzaGVldEJvYXJkLnBsYW5EdXJhdGlvbicpXCIgcHJvcD1cInBsYW5EdXJhdGlvblwiIHdpZHRoPVwiMTEwXCIgYWxpZ249XCJjZW50ZXJcIj5cclxuXHRcdFx0XHRcdFx0XHQ8dGVtcGxhdGUgI2RlZmF1bHQ9XCJzY29wZVwiPnt7IHNjb3BlLnJvdy5wbGFuRHVyYXRpb24gPz8gJy0nIH19PC90ZW1wbGF0ZT5cclxuXHRcdFx0XHRcdFx0PC9lbC10YWJsZS1jb2x1bW4+XHJcblx0XHRcdFx0XHRcdDxlbC10YWJsZS1jb2x1bW4gOmxhYmVsPVwidCgndGltZXNoZWV0Qm9hcmQuZmlsbGVkSG91cnMnKVwiIHdpZHRoPVwiMTMwXCIgYWxpZ249XCJjZW50ZXJcIj5cclxuXHRcdFx0XHRcdFx0XHQ8dGVtcGxhdGUgI2RlZmF1bHQ9XCJzY29wZVwiPlxyXG5cdFx0XHRcdFx0XHRcdFx0PHNwYW4gOnN0eWxlPVwib3ZlckZpbGxlZChzY29wZS5yb3cpID8gJ2NvbG9yOiNmNTZjNmM7Zm9udC13ZWlnaHQ6Ym9sZCcgOiAnJ1wiPlxyXG5cdFx0XHRcdFx0XHRcdFx0XHR7eyBzY29wZS5yb3cuZmlsbGVkSG91cnMgPz8gMCB9fXt7IHNjb3BlLnJvdy5wbGFuRHVyYXRpb24gIT0gbnVsbCA/ICcgLyAnICsgc2NvcGUucm93LnBsYW5EdXJhdGlvbiA6ICcnIH19XHJcblx0XHRcdFx0XHRcdFx0XHQ8L3NwYW4+XHJcblx0XHRcdFx0XHRcdFx0PC90ZW1wbGF0ZT5cclxuXHRcdFx0XHRcdFx0PC9lbC10YWJsZS1jb2x1bW4+XHJcblx0XHRcdFx0XHRcdDxlbC10YWJsZS1jb2x1bW4gOmxhYmVsPVwidCgndGltZXNoZWV0Qm9hcmQudG9kYXlGaWxsZWQnKVwiIHdpZHRoPVwiMTEwXCIgYWxpZ249XCJjZW50ZXJcIj5cclxuXHRcdFx0XHRcdFx0PHRlbXBsYXRlICNkZWZhdWx0PVwic2NvcGVcIj5cclxuXHRcdFx0XHRcdFx0XHQ8ZWwtdGFnIHYtaWY9XCJ0YXNrRGF5SG91cnMoc2NvcGUucm93LmlkKSA+IDBcIiB0eXBlPVwic3VjY2Vzc1wiPnt7IHRhc2tEYXlIb3VycyhzY29wZS5yb3cuaWQpIH19PC9lbC10YWc+XHJcblx0XHRcdFx0XHRcdFx0PHNwYW4gdi1lbHNlIHN0eWxlPVwiY29sb3I6IHZhcigtLWVsLXRleHQtY29sb3ItcGxhY2Vob2xkZXIpXCI+LTwvc3Bhbj5cclxuXHRcdFx0XHRcdFx0PC90ZW1wbGF0ZT5cclxuXHRcdFx0XHRcdDwvZWwtdGFibGUtY29sdW1uPlxyXG5cdFx0XHRcdFx0PGVsLXRhYmxlLWNvbHVtbiA6bGFiZWw9XCJ0KCd0aW1lc2hlZXRCb2FyZC53b3JrRGVzYycpXCIgbWluLXdpZHRoPVwiMTYwXCIgc2hvdy1vdmVyZmxvdy10b29sdGlwPlxyXG5cdFx0XHRcdFx0XHQ8dGVtcGxhdGUgI2RlZmF1bHQ9XCJzY29wZVwiPlxyXG5cdFx0XHRcdFx0XHRcdDxzcGFuIHYtaWY9XCJ0YXNrRGF5RGVzYyhzY29wZS5yb3cuaWQpXCI+e3sgdGFza0RheURlc2Moc2NvcGUucm93LmlkKSB9fTwvc3Bhbj5cclxuXHRcdFx0XHRcdFx0XHQ8c3BhbiB2LWVsc2Ugc3R5bGU9XCJjb2xvcjogdmFyKC0tZWwtdGV4dC1jb2xvci1wbGFjZWhvbGRlcilcIj4tPC9zcGFuPlxyXG5cdFx0XHRcdFx0XHQ8L3RlbXBsYXRlPlxyXG5cdFx0XHRcdFx0PC9lbC10YWJsZS1jb2x1bW4+XHJcblx0XHRcdFx0XHQ8L2VsLXRhYmxlPlxyXG5cdFx0XHRcdDxwYWdpbmF0aW9uXHJcblx0XHRcdFx0XHR2LXNob3c9XCJmaWx0ZXJlZFRhc2tMaXN0Lmxlbmd0aCA+IDBcIlxyXG5cdFx0XHRcdFx0OmN1cnJlbnQ9XCJxdWVyeVBhcmFtcy5wYWdlXCJcclxuXHRcdFx0XHRcdDpzaXplPVwicXVlcnlQYXJhbXMubGltaXRcIlxyXG5cdFx0XHRcdFx0OnRvdGFsPVwiZmlsdGVyZWRUYXNrTGlzdC5sZW5ndGhcIlxyXG5cdFx0XHRcdFx0QGN1cnJlbnQtY2hhbmdlPVwib25QYWdlQ2hhbmdlXCJcclxuXHRcdFx0XHRcdEBzaXplLWNoYW5nZT1cIm9uU2l6ZUNoYW5nZVwiXHJcblx0XHRcdFx0Lz5cclxuXHRcdFx0PC9kaXY+XHJcblx0XHQ8L2Rpdj5cclxuXHQ8L2Rpdj5cclxuPC90ZW1wbGF0ZT5cclxuXHJcbjxzY3JpcHQgbGFuZz1cInRzXCIgbmFtZT1cIlByb2plY3RUaW1lc2hlZXRCb2FyZFwiIHNldHVwPlxyXG5pbXBvcnQgeyB0aW1lc2hlZXRDYWxlbmRhciwgbG9hZEJhY2tmaWxsRGF5cywgREVGQVVMVF9CQUNLRklMTF9EQVlTIH0gZnJvbSAnL0AvYXBpL3Byb2plY3QvdGltZXNoZWV0JztcclxuaW1wb3J0IHsgd2JzVGFza1NlbGVjdGFibGUgfSBmcm9tICcvQC9hcGkvcHJvamVjdC93YnNUYXNrJztcclxuaW1wb3J0IHsgVGltZXIsIERvY3VtZW50LCBDYWxlbmRhciwgVHJlbmRDaGFydHMgfSBmcm9tICdAZWxlbWVudC1wbHVzL2ljb25zLXZ1ZSc7XHJcbmltcG9ydCBWQ2hhcnQgZnJvbSAndnVlLWVjaGFydHMnO1xyXG5pbXBvcnQgeyB1c2UgfSBmcm9tICdlY2hhcnRzL2NvcmUnO1xyXG5pbXBvcnQgeyBCYXJDaGFydCB9IGZyb20gJ2VjaGFydHMvY2hhcnRzJztcclxuaW1wb3J0IHsgR3JpZENvbXBvbmVudCwgTGVnZW5kQ29tcG9uZW50LCBUaXRsZUNvbXBvbmVudCwgVG9vbHRpcENvbXBvbmVudCwgRGF0YVpvb21Db21wb25lbnQgfSBmcm9tICdlY2hhcnRzL2NvbXBvbmVudHMnO1xyXG5pbXBvcnQgeyBDYW52YXNSZW5kZXJlciB9IGZyb20gJ2VjaGFydHMvcmVuZGVyZXJzJztcclxuaW1wb3J0IHsgdXNlSTE4biB9IGZyb20gJ3Z1ZS1pMThuJztcclxuXHJcbnVzZShbVGl0bGVDb21wb25lbnQsIFRvb2x0aXBDb21wb25lbnQsIExlZ2VuZENvbXBvbmVudCwgR3JpZENvbXBvbmVudCwgRGF0YVpvb21Db21wb25lbnQsIEJhckNoYXJ0LCBDYW52YXNSZW5kZXJlcl0pO1xyXG5cclxuY29uc3QgeyB0IH0gPSB1c2VJMThuKCk7XHJcblxyXG4vLyDliIbpobXnirbmgIFcclxuY29uc3QgcXVlcnlQYXJhbXMgPSByZWYoeyBwYWdlOiAxLCBsaW1pdDogMTAgfSk7XHJcblxyXG5jb25zdCBvblBhZ2VDaGFuZ2UgPSAocGFnZTogbnVtYmVyKSA9PiB7XHJcblx0cXVlcnlQYXJhbXMudmFsdWUucGFnZSA9IHBhZ2U7XHJcbn07XHJcblxyXG5jb25zdCBvblNpemVDaGFuZ2UgPSAoc2l6ZTogbnVtYmVyKSA9PiB7XHJcblx0cXVlcnlQYXJhbXMudmFsdWUubGltaXQgPSBzaXplO1xyXG5cdHF1ZXJ5UGFyYW1zLnZhbHVlLnBhZ2UgPSAxO1xyXG59O1xyXG5cclxuLy8g5b2T5YmN5pel5pyf5piv5ZCm6LaF5Ye65aGr5oql56qX5Y+jXHJcbmNvbnN0IGlzT3V0c2lkZVdpbmRvdyA9IGNvbXB1dGVkKCgpID0+IHtcclxuXHRjb25zdCB0b2RheSA9IG5ldyBEYXRlKCk7XHJcblx0dG9kYXkuc2V0SG91cnMoMjMsIDU5LCA1OSwgOTk5KTtcclxuXHRjb25zdCBzZWxlY3RlZERhdGUgPSBuZXcgRGF0ZSh3b3JrRGF0ZS52YWx1ZSk7XHJcblx0Y29uc3QgbWluID0gbmV3IERhdGUoKTtcclxuXHRtaW4uc2V0RGF0ZShtaW4uZ2V0RGF0ZSgpIC0gKGJhY2tmaWxsRGF5cy52YWx1ZSAtIDEpKTtcclxuXHRtaW4uc2V0SG91cnMoMCwgMCwgMCwgMCk7XHJcblx0cmV0dXJuIHNlbGVjdGVkRGF0ZSA8IG1pbiB8fCBzZWxlY3RlZERhdGUgPiB0b2RheTtcclxufSk7XHJcblxyXG4vLyDloavmiqXnqpflj6PlhoXov4fmu6QgQ0xPU0VEIOS7u+WKoe+8m+i2heWHuueql+WPo+WPquaYvuekuuW3suWhq+aKpeW3peaXtueahOS7u+WKoVxyXG5jb25zdCBmaWx0ZXJlZFRhc2tMaXN0ID0gY29tcHV0ZWQoKCkgPT4ge1xyXG5cdGlmIChpc091dHNpZGVXaW5kb3cudmFsdWUpIHtcclxuXHRcdC8vIOi2heWHuuWhq+aKpeeql+WPozog5Y+q5pi+56S65bey5aGr5oql5bel5pe255qE5Lu75YqhXHJcblx0XHRjb25zdCBmaWxsZWRUYXNrSWRzID0gbmV3IFNldChkYXlSZWNvcmRzLnZhbHVlLm1hcCgocjogYW55KSA9PiBTdHJpbmcoci53YnNUYXNrSWQpKSk7XHJcblx0XHRyZXR1cm4gdGFza0xpc3QudmFsdWUuZmlsdGVyKCh0YXNrOiBhbnkpID0+IGZpbGxlZFRhc2tJZHMuaGFzKFN0cmluZyh0YXNrLmlkKSkpO1xyXG5cdH1cclxuXHQvLyDloavmiqXnqpflj6PlhoU6IOi/h+a7pCBDTE9TRUQg5Lu75YqhXHJcblx0cmV0dXJuIHRhc2tMaXN0LnZhbHVlLmZpbHRlcigodGFzazogYW55KSA9PiB0YXNrLnN0YXR1cyAhPT0gJ0NMT1NFRCcpO1xyXG59KTtcclxuXHJcbi8vIOWIhumhteWQjueahOS7u+WKoeWIl+ihqFxyXG5jb25zdCBwYWdpbmF0ZWRUYXNrTGlzdCA9IGNvbXB1dGVkKCgpID0+IHtcclxuXHRjb25zdCB7IHBhZ2UsIGxpbWl0IH0gPSBxdWVyeVBhcmFtcy52YWx1ZTtcclxuXHRjb25zdCBzdGFydCA9IChwYWdlIC0gMSkgKiBsaW1pdDtcclxuXHRyZXR1cm4gZmlsdGVyZWRUYXNrTGlzdC52YWx1ZS5zbGljZShzdGFydCwgc3RhcnQgKyBsaW1pdCk7XHJcbn0pO1xyXG5cclxuY29uc3QgdGFibGVTdHlsZSA9IHtcclxuXHRjZWxsU3R5bGU6ICgpID0+ICh7IHBhZGRpbmc6ICc0cHggMCcgfSksXHJcblx0aGVhZGVyQ2VsbFN0eWxlOiAoKSA9PiAoeyBwYWRkaW5nOiAnNHB4IDAnIH0pLFxyXG59O1xyXG5cclxuY29uc3QgZm10RGF0ZSA9IChkOiBEYXRlKSA9PlxyXG5cdGAke2QuZ2V0RnVsbFllYXIoKX0tJHtTdHJpbmcoZC5nZXRNb250aCgpICsgMSkucGFkU3RhcnQoMiwgJzAnKX0tJHtTdHJpbmcoZC5nZXREYXRlKCkpLnBhZFN0YXJ0KDIsICcwJyl9YDtcclxuXHJcbi8vIC0tLS0tLS0tLS0g5bel5L2c5pel5pyfICjlpKnnu7TluqblhaXlj6PvvIzlj5fmnIDov5/loavmiqXlpKnmlbDpmZDliLYpIC0tLS0tLS0tLS1cclxuY29uc3Qgd29ya0RhdGUgPSByZWYoZm10RGF0ZShuZXcgRGF0ZSgpKSk7XHJcbmNvbnN0IGJhY2tmaWxsRGF5cyA9IHJlZihERUZBVUxUX0JBQ0tGSUxMX0RBWVMpO1xyXG5cclxuY29uc3QgZGlzYWJsZWREYXRlID0gKGRhdGU6IERhdGUpID0+IHtcclxuXHQvLyDmnKrmnaXml6XmnJ8g5LiN5Y+v6YCJ5Lit77yMRWxlbWVudCBQbHVzIOS8muemgeeUqFxyXG5cdGNvbnN0IHRvZGF5ID0gbmV3IERhdGUoKTtcclxuXHR0b2RheS5zZXRIb3VycygyMywgNTksIDU5LCA5OTkpO1xyXG5cdHJldHVybiBkYXRlLmdldFRpbWUoKSA+IHRvZGF5LmdldFRpbWUoKTtcclxufTtcclxuXHJcbi8vIOaXpeacn+mAieaLqeWZqOWNleWFg+agvOagt+W8j1xyXG4vLyAtIOWPr+Whq+aKpeiMg+WbtDog5rWF6JOd6Imy5ZyG5ZyI6IOM5pmvXHJcbi8vIC0g5LiN5Y+v5aGr5oql55qE5Y6G5Y+y5pel5pyfOiDngbDoibLmloflrZfvvIzkuI3npoHmraLpgInmi6lcclxuLy8gLSDmnKrmnaXml6XmnJ86IEVsZW1lbnQgUGx1cyBkaXNhYmxlZCDkvJroh6rliqjngbDmjolcclxuY29uc3QgZGF0ZUNlbGxDbGFzcyA9IChkYXRhOiBhbnkpID0+IHtcclxuXHRjb25zdCBkYXRlID0gbmV3IERhdGUoZGF0YS5kYXRlKTtcclxuXHRkYXRlLnNldEhvdXJzKDAsIDAsIDAsIDApO1xyXG5cdGNvbnN0IHRvZGF5ID0gbmV3IERhdGUoKTtcclxuXHR0b2RheS5zZXRIb3VycygwLCAwLCAwLCAwKTtcclxuXHRjb25zdCBtaW4gPSBuZXcgRGF0ZSgpO1xyXG5cdG1pbi5zZXREYXRlKG1pbi5nZXREYXRlKCkgLSAoYmFja2ZpbGxEYXlzLnZhbHVlIC0gMSkpO1xyXG5cdG1pbi5zZXRIb3VycygwLCAwLCAwLCAwKTtcclxuXHRpZiAoZGF0ZSA+IHRvZGF5KSB7XHJcblx0XHQvLyDmnKrmnaXml6XmnJ86IOS+nei1liA6ZGlzYWJsZWQtZGF0Ze+8jOi/memHjOS4jemineWkluWKoOexu1xyXG5cdFx0cmV0dXJuICcnO1xyXG5cdH1cclxuXHRpZiAoZGF0ZSA+PSBtaW4gJiYgZGF0ZSA8PSB0b2RheSkge1xyXG5cdFx0Ly8g5Y+v5aGr5oql6IyD5Zu0OiDmtYXok53oibLlnIblnIjog4zmma9cclxuXHRcdHJldHVybiAnYmFja2ZpbGwtZGF0ZS1jZWxsJztcclxuXHR9XHJcblx0Ly8g5LiN5Y+v5aGr5oql55qE5Y6G5Y+y5pel5pyfOiDngbDoibLmloflrZdcclxuXHRyZXR1cm4gJ291dC1vZi13aW5kb3ctZGF0ZS1jZWxsJztcclxufTtcclxuXHJcbi8vIC0tLS0tLS0tLS0g5oiR55qE5Lu75YqhIC0tLS0tLS0tLS1cclxuY29uc3QgdGFza0xpc3QgPSByZWY8YW55W10+KFtdKTtcclxuY29uc3QgdGFza0xvYWRpbmcgPSByZWYoZmFsc2UpO1xyXG5cclxuY29uc3QgbG9hZFRhc2tzID0gYXN5bmMgKCkgPT4ge1xyXG5cdHRhc2tMb2FkaW5nLnZhbHVlID0gdHJ1ZTtcclxuXHR0cnkge1xyXG5cdFx0Y29uc3QgeyBkYXRhIH0gPSBhd2FpdCB3YnNUYXNrU2VsZWN0YWJsZSgpO1xyXG5cdFx0dGFza0xpc3QudmFsdWUgPSBkYXRhIHx8IFtdO1xyXG5cdH0gY2F0Y2gge1xyXG5cdFx0dGFza0xpc3QudmFsdWUgPSBbXTtcclxuXHR9IGZpbmFsbHkge1xyXG5cdFx0dGFza0xvYWRpbmcudmFsdWUgPSBmYWxzZTtcclxuXHR9XHJcbn07XHJcblxyXG4vLyDntK/orqHloavmiqXlt7LotoXorqHliJLlt6XmnJ/ml7bmoIfnuqJcclxuY29uc3Qgb3ZlckZpbGxlZCA9ICh0YXNrOiBhbnkpID0+IHRhc2sucGxhbkR1cmF0aW9uICE9IG51bGwgJiYgKHRhc2suZmlsbGVkSG91cnMgPz8gMCkgPiBOdW1iZXIodGFzay5wbGFuRHVyYXRpb24pO1xyXG5cclxuLy8g5Lu75Yqh54q25oCB5bGV56S65pig5bCEIChXQlMg5Lu75YqhIDYg5oCBKVxyXG5jb25zdCB0YXNrU3RhdHVzTGFiZWwgPSAoc3RhdHVzOiBzdHJpbmcpID0+IHtcclxuXHRjb25zdCBtYXA6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XHJcblx0XHRVTlJFTEVBU0VEOiB0KCd0aW1lc2hlZXRCb2FyZC50YXNrU3RhdHVzVU5SRUxFQVNFRCcpLFxyXG5cdFx0Tk9UX1NUQVJURUQ6IHQoJ3RpbWVzaGVldEJvYXJkLnRhc2tTdGF0dXNOT1RfU1RBUlRFRCcpLFxyXG5cdFx0SU5fUFJPR1JFU1M6IHQoJ3RpbWVzaGVldEJvYXJkLnRhc2tTdGF0dXNJTl9QUk9HUkVTUycpLFxyXG5cdFx0UEFVU0VEOiB0KCd0aW1lc2hlZXRCb2FyZC50YXNrU3RhdHVzUEFVU0VEJyksXHJcblx0XHRQRU5ESU5HX1JFVklFVzogdCgndGltZXNoZWV0Qm9hcmQudGFza1N0YXR1c1BFTkRJTkdfUkVWSUVXJyksXHJcblx0XHRDTE9TRUQ6IHQoJ3RpbWVzaGVldEJvYXJkLnRhc2tTdGF0dXNDTE9TRUQnKSxcclxuXHR9O1xyXG5cdHJldHVybiBtYXBbc3RhdHVzXSB8fCBzdGF0dXM7XHJcbn07XHJcblxyXG5jb25zdCB0YXNrU3RhdHVzVGFnID0gKHN0YXR1czogc3RyaW5nKSA9PiB7XHJcblx0Y29uc3QgbWFwOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xyXG5cdFx0VU5SRUxFQVNFRDogJ2luZm8nLFxyXG5cdFx0Tk9UX1NUQVJURUQ6ICdzdWNjZXNzJyxcclxuXHRcdElOX1BST0dSRVNTOiAnc3VjY2VzcycsXHJcblx0XHRQQVVTRUQ6ICd3YXJuaW5nJyxcclxuXHRcdFBFTkRJTkdfUkVWSUVXOiAncHJpbWFyeScsXHJcblx0XHRDTE9TRUQ6ICdpbmZvJyxcclxuXHR9O1xyXG5cdHJldHVybiBtYXBbc3RhdHVzXSB8fCAnaW5mbyc7XHJcbn07XHJcblxyXG4vLyAtLS0tLS0tLS0tIOaIkeeahOW3peaXtuiusOW9lSAo5oyJ5pyI5Yqg6L2977yM5YmN56uv5oyJ5aSp6L+H5rukKSAtLS0tLS0tLS0tXHJcbmNvbnN0IG1vbnRoUmVjb3JkcyA9IHJlZjxhbnlbXT4oW10pO1xyXG5cclxuY29uc3QgbG9hZFJlY29yZHMgPSBhc3luYyAoKSA9PiB7XHJcblx0dHJ5IHtcclxuXHRcdGNvbnN0IHllYXJNb250aCA9IHdvcmtEYXRlLnZhbHVlLnNsaWNlKDAsIDcpO1xyXG5cdFx0Y29uc3QgeyBkYXRhIH0gPSBhd2FpdCB0aW1lc2hlZXRDYWxlbmRhcih7IHllYXJNb250aCB9KTtcclxuXHRcdG1vbnRoUmVjb3Jkcy52YWx1ZSA9IGRhdGEgfHwgW107XHJcblx0fSBjYXRjaCB7XHJcblx0XHRtb250aFJlY29yZHMudmFsdWUgPSBbXTtcclxuXHR9XHJcbn07XHJcblxyXG5jb25zdCBsb2FkQWxsID0gYXN5bmMgKCkgPT4ge1xyXG5cdGF3YWl0IFByb21pc2UuYWxsKFtsb2FkVGFza3MoKSwgbG9hZFJlY29yZHMoKSwgbG9hZEJhY2tmaWxsKCldKTtcclxufTtcclxuXHJcbmNvbnN0IGxvYWRCYWNrZmlsbCA9IGFzeW5jICgpID0+IHtcclxuXHRiYWNrZmlsbERheXMudmFsdWUgPSBhd2FpdCBsb2FkQmFja2ZpbGxEYXlzKCk7XHJcbn07XHJcblxyXG4vLyDlvZPml6XorrDlvZUgKOeUqOS6jue7n+iuoeiuoeeulylcclxuY29uc3QgZGF5UmVjb3JkcyA9IGNvbXB1dGVkKCgpID0+IG1vbnRoUmVjb3Jkcy52YWx1ZS5maWx0ZXIoKHI6IGFueSkgPT4gci53b3JrRGF0ZSA9PT0gd29ya0RhdGUudmFsdWUpKTtcclxuXHJcbi8vIOW9k+aXpeaAu+W3peaXtiAvIOacrOaciOaAu+W3peaXtlxyXG5jb25zdCBkYXlUb3RhbEhvdXJzID0gY29tcHV0ZWQoKCkgPT4gZGF5UmVjb3Jkcy52YWx1ZS5yZWR1Y2UoKHN1bTogbnVtYmVyLCByOiBhbnkpID0+IHN1bSArIE51bWJlcihyLndvcmtIb3VycyB8fCAwKSwgMCkpO1xyXG5jb25zdCBtb250aFRvdGFsSG91cnMgPSBjb21wdXRlZCgoKSA9PiBtb250aFJlY29yZHMudmFsdWUucmVkdWNlKChzdW06IG51bWJlciwgcjogYW55KSA9PiBzdW0gKyBOdW1iZXIoci53b3JrSG91cnMgfHwgMCksIDApKTtcclxuXHJcbi8vIOacrOWRqOaAu+W3peaXtiAvIOacrOWRqOW3suWuoeaJueW3peaXtlxyXG5jb25zdCB3ZWVrVG90YWxIb3VycyA9IGNvbXB1dGVkKCgpID0+IHtcclxuXHRjb25zdCBzZWxlY3RlZCA9IG5ldyBEYXRlKHdvcmtEYXRlLnZhbHVlKTtcclxuXHRjb25zdCBkYXlPZldlZWsgPSBzZWxlY3RlZC5nZXREYXkoKTtcclxuXHRjb25zdCBtb25kYXkgPSBuZXcgRGF0ZShzZWxlY3RlZCk7XHJcblx0bW9uZGF5LnNldERhdGUobW9uZGF5LmdldERhdGUoKSAtIChkYXlPZldlZWsgPT09IDAgPyA2IDogZGF5T2ZXZWVrIC0gMSkpO1xyXG5cdGNvbnN0IHN1bmRheSA9IG5ldyBEYXRlKG1vbmRheSk7XHJcblx0c3VuZGF5LnNldERhdGUoc3VuZGF5LmdldERhdGUoKSArIDYpO1xyXG5cdHJldHVybiBtb250aFJlY29yZHMudmFsdWVcclxuXHRcdC5maWx0ZXIoKHI6IGFueSkgPT4ge1xyXG5cdFx0XHRjb25zdCBkID0gbmV3IERhdGUoci53b3JrRGF0ZSk7XHJcblx0XHRcdHJldHVybiBkID49IG1vbmRheSAmJiBkIDw9IHN1bmRheTtcclxuXHRcdH0pXHJcblx0XHQucmVkdWNlKChzdW06IG51bWJlciwgcjogYW55KSA9PiBzdW0gKyBOdW1iZXIoci53b3JrSG91cnMgfHwgMCksIDApO1xyXG59KTtcclxuXHJcbmNvbnN0IHdlZWtBcHByb3ZlZEhvdXJzID0gY29tcHV0ZWQoKCkgPT4ge1xyXG5cdGNvbnN0IHNlbGVjdGVkID0gbmV3IERhdGUod29ya0RhdGUudmFsdWUpO1xyXG5cdGNvbnN0IGRheU9mV2VlayA9IHNlbGVjdGVkLmdldERheSgpO1xyXG5cdGNvbnN0IG1vbmRheSA9IG5ldyBEYXRlKHNlbGVjdGVkKTtcclxuXHRtb25kYXkuc2V0RGF0ZShtb25kYXkuZ2V0RGF0ZSgpIC0gKGRheU9mV2VlayA9PT0gMCA/IDYgOiBkYXlPZldlZWsgLSAxKSk7XHJcblx0Y29uc3Qgc3VuZGF5ID0gbmV3IERhdGUobW9uZGF5KTtcclxuXHRzdW5kYXkuc2V0RGF0ZShzdW5kYXkuZ2V0RGF0ZSgpICsgNik7XHJcblx0cmV0dXJuIG1vbnRoUmVjb3Jkcy52YWx1ZVxyXG5cdFx0LmZpbHRlcigocjogYW55KSA9PiB7XHJcblx0XHRcdGNvbnN0IGQgPSBuZXcgRGF0ZShyLndvcmtEYXRlKTtcclxuXHRcdFx0cmV0dXJuIGQgPj0gbW9uZGF5ICYmIGQgPD0gc3VuZGF5ICYmIHIuc3RhdHVzID09PSAnQVBQUk9WRUQnO1xyXG5cdFx0fSlcclxuXHRcdC5yZWR1Y2UoKHN1bTogbnVtYmVyLCByOiBhbnkpID0+IHN1bSArIE51bWJlcihyLndvcmtIb3VycyB8fCAwKSwgMCk7XHJcbn0pO1xyXG5cclxuLy8g5pys5pyI5bey5a6h5om55bel5pe2XHJcbmNvbnN0IG1vbnRoQXBwcm92ZWRIb3VycyA9IGNvbXB1dGVkKCgpID0+XHJcblx0bW9udGhSZWNvcmRzLnZhbHVlXHJcblx0XHQuZmlsdGVyKChyOiBhbnkpID0+IHIuc3RhdHVzID09PSAnQVBQUk9WRUQnKVxyXG5cdFx0LnJlZHVjZSgoc3VtOiBudW1iZXIsIHI6IGFueSkgPT4gc3VtICsgTnVtYmVyKHIud29ya0hvdXJzIHx8IDApLCAwKVxyXG4pO1xyXG5cclxuLy8g5p+Q5Lu75Yqh5Zyo6YCJ5a6a5pel5pyf55qE5bey5aGr5bel5pe2XHJcbmNvbnN0IHRhc2tEYXlIb3VycyA9ICh0YXNrSWQ6IHN0cmluZykgPT5cclxuXHRkYXlSZWNvcmRzLnZhbHVlXHJcblx0XHQuZmlsdGVyKChyOiBhbnkpID0+IFN0cmluZyhyLndic1Rhc2tJZCkgPT09IFN0cmluZyh0YXNrSWQpKVxyXG5cdFx0LnJlZHVjZSgoc3VtOiBudW1iZXIsIHI6IGFueSkgPT4gc3VtICsgTnVtYmVyKHIud29ya0hvdXJzIHx8IDApLCAwKTtcclxuXHJcbi8vIOafkOS7u+WKoeWcqOmAieWumuaXpeacn+eahOW3peS9nOWGheWuueaPj+i/sCAo5aSa5p2h5Lul77yb5ou85o6lKVxyXG5jb25zdCB0YXNrRGF5RGVzYyA9ICh0YXNrSWQ6IHN0cmluZykgPT5cclxuXHRkYXlSZWNvcmRzLnZhbHVlXHJcblx0XHQuZmlsdGVyKChyOiBhbnkpID0+IFN0cmluZyhyLndic1Rhc2tJZCkgPT09IFN0cmluZyh0YXNrSWQpICYmIHIud29ya0Rlc2MpXHJcblx0XHQubWFwKChyOiBhbnkpID0+IHIud29ya0Rlc2MpXHJcblx0XHQuam9pbign77ybJyk7XHJcblxyXG4vLyDmn5Dku7vliqHlnKjpgInlrprml6XmnJ/nmoTlrqHmibnnirbmgIFcclxuY29uc3QgdGFza0RheVN0YXR1cyA9ICh0YXNrSWQ6IHN0cmluZykgPT4ge1xyXG5cdGNvbnN0IHJlY29yZCA9IGRheVJlY29yZHMudmFsdWUuZmluZCgocjogYW55KSA9PiBTdHJpbmcoci53YnNUYXNrSWQpID09PSBTdHJpbmcodGFza0lkKSk7XHJcblx0cmV0dXJuIHJlY29yZCA/IHJlY29yZC5zdGF0dXMgOiBudWxsO1xyXG59O1xyXG5cclxuLy8g5bel5pe26K6w5b2V5a6h5om554q25oCB5bGV56S65pig5bCEXHJcbmNvbnN0IHRpbWVzaGVldFN0YXR1c0xhYmVsID0gKHN0YXR1czogc3RyaW5nKSA9PiB7XHJcblx0Y29uc3QgbWFwOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xyXG5cdFx0RFJBRlQ6IHQoJ3RpbWVzaGVldEJvYXJkLmRyYWZ0JyksXHJcblx0XHRSRUpFQ1RFRDogdCgndGltZXNoZWV0Qm9hcmQucmVqZWN0ZWQnKSxcclxuXHRcdFNVQk1JVFRFRDogdCgndGltZXNoZWV0Qm9hcmQuc3VibWl0dGVkJyksXHJcblx0XHRBUFBST1ZFRDogdCgndGltZXNoZWV0Qm9hcmQuYXBwcm92ZWQnKSxcclxuXHR9O1xyXG5cdHJldHVybiBtYXBbc3RhdHVzXSB8fCBzdGF0dXM7XHJcbn07XHJcblxyXG5jb25zdCB0aW1lc2hlZXRTdGF0dXNUYWcgPSAoc3RhdHVzOiBzdHJpbmcpID0+IHtcclxuXHRjb25zdCBtYXA6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XHJcblx0XHREUkFGVDogJ2luZm8nLFxyXG5cdFx0UkVKRUNURUQ6ICdkYW5nZXInLFxyXG5cdFx0U1VCTUlUVEVEOiAnd2FybmluZycsXHJcblx0XHRBUFBST1ZFRDogJ3N1Y2Nlc3MnLFxyXG5cdH07XHJcblx0cmV0dXJuIG1hcFtzdGF0dXNdIHx8ICdpbmZvJztcclxufTtcclxuXHJcbi8vIC0tLS0tLS0tLS0g5pyI5bqm5aCG5Y+g5p+x54q25Zu+IC0tLS0tLS0tLS1cclxuY29uc3QgZGF5c0luTW9udGggPSBjb21wdXRlZCgoKSA9PiB7XHJcblx0Y29uc3QgW3llYXIsIG1vbnRoXSA9IHdvcmtEYXRlLnZhbHVlLnNwbGl0KCctJykubWFwKE51bWJlcik7XHJcblx0cmV0dXJuIG5ldyBEYXRlKHllYXIsIG1vbnRoLCAwKS5nZXREYXRlKCk7XHJcbn0pO1xyXG5cclxuY29uc3QgY2hhcnREYXRlcyA9IGNvbXB1dGVkKCgpID0+IHtcclxuXHRjb25zdCBbLCBtb250aF0gPSB3b3JrRGF0ZS52YWx1ZS5zcGxpdCgnLScpLm1hcChOdW1iZXIpO1xyXG5cdHJldHVybiBBcnJheS5mcm9tKHsgbGVuZ3RoOiBkYXlzSW5Nb250aC52YWx1ZSB9LCAoXywgaSkgPT4gYCR7bW9udGh9LyR7aSArIDF9YCk7XHJcbn0pO1xyXG5cclxuLy8g6YCJ5Lit55qE5pel5pyf5qCH562+ICjmnIgv5pelKSwg55So5LqO5p+x54q25Zu+6auY5Lqu5b2T5YmN6YCJ5Lit55qE5bel5L2c5pel5pyfXHJcbmNvbnN0IHNlbGVjdGVkRGF5TGFiZWwgPSBjb21wdXRlZCgoKSA9PiB7XHJcblx0Y29uc3QgWywgbW9udGgsIGRheV0gPSB3b3JrRGF0ZS52YWx1ZS5zcGxpdCgnLScpLm1hcChOdW1iZXIpO1xyXG5cdHJldHVybiBgJHttb250aH0vJHtkYXl9YDtcclxufSk7XHJcblxyXG4vLyDmjInlpKnnu5/orqHlkITnirbmgIHlt6Xml7ZcclxuY29uc3QgY2hhcnRTZXJpZXNEYXRhID0gY29tcHV0ZWQoKCkgPT4ge1xyXG5cdGNvbnN0IFt5ZWFyLCBtb250aF0gPSB3b3JrRGF0ZS52YWx1ZS5zcGxpdCgnLScpLm1hcChOdW1iZXIpO1xyXG5cdGNvbnN0IGRheXMgPSBkYXlzSW5Nb250aC52YWx1ZTtcclxuXHRjb25zdCBkcmFmdCA9IG5ldyBBcnJheShkYXlzKS5maWxsKDApO1xyXG5cdGNvbnN0IHJlamVjdGVkID0gbmV3IEFycmF5KGRheXMpLmZpbGwoMCk7XHJcblx0Y29uc3Qgc3VibWl0dGVkID0gbmV3IEFycmF5KGRheXMpLmZpbGwoMCk7XHJcblx0Y29uc3QgYXBwcm92ZWQgPSBuZXcgQXJyYXkoZGF5cykuZmlsbCgwKTtcclxuXHJcblx0bW9udGhSZWNvcmRzLnZhbHVlLmZvckVhY2goKHI6IGFueSkgPT4ge1xyXG5cdFx0Y29uc3QgZCA9IG5ldyBEYXRlKHIud29ya0RhdGUpO1xyXG5cdFx0aWYgKGQuZ2V0RnVsbFllYXIoKSA9PT0geWVhciAmJiBkLmdldE1vbnRoKCkgKyAxID09PSBtb250aCkge1xyXG5cdFx0XHRjb25zdCBpZHggPSBkLmdldERhdGUoKSAtIDE7XHJcblx0XHRcdGNvbnN0IGhvdXJzID0gTnVtYmVyKHIud29ya0hvdXJzIHx8IDApO1xyXG5cdFx0XHRpZiAoci5zdGF0dXMgPT09ICdEUkFGVCcpIHtcclxuXHRcdFx0XHRkcmFmdFtpZHhdICs9IGhvdXJzO1xyXG5cdFx0XHR9IGVsc2UgaWYgKHIuc3RhdHVzID09PSAnUkVKRUNURUQnKSB7XHJcblx0XHRcdFx0cmVqZWN0ZWRbaWR4XSArPSBob3VycztcclxuXHRcdFx0fSBlbHNlIGlmIChyLnN0YXR1cyA9PT0gJ1NVQk1JVFRFRCcpIHtcclxuXHRcdFx0XHRzdWJtaXR0ZWRbaWR4XSArPSBob3VycztcclxuXHRcdFx0fSBlbHNlIGlmIChyLnN0YXR1cyA9PT0gJ0FQUFJPVkVEJykge1xyXG5cdFx0XHRcdGFwcHJvdmVkW2lkeF0gKz0gaG91cnM7XHJcblx0XHRcdH1cclxuXHRcdH1cclxuXHR9KTtcclxuXHJcblx0cmV0dXJuIHsgZHJhZnQsIHJlamVjdGVkLCBzdWJtaXR0ZWQsIGFwcHJvdmVkIH07XHJcbn0pO1xyXG5cclxuY29uc3QgY2hhcnRPcHRpb24gPSBjb21wdXRlZCgoKSA9PiB7XHJcblx0Ly8g5om+5Yiw5b2T5YmN6YCJ5Lit5pel5pyf5ZyoeOi9tOS4reeahOe0ouW8lVxyXG5cdGNvbnN0IHNlbGVjdGVkSW5kZXggPSBjaGFydERhdGVzLnZhbHVlLmZpbmRJbmRleChkYXRlID0+IGRhdGUgPT09IHNlbGVjdGVkRGF5TGFiZWwudmFsdWUpO1xyXG5cclxuXHQvLyDkuLrmr4/kuKrns7vliJfmt7vliqDpgInkuK3ml6XmnJ/nmoTomZrnur/ovrnmoYbmoLflvI9cclxuXHRjb25zdCBwcm9jZXNzU2VyaWVzRGF0YSA9IChkYXRhOiBudW1iZXJbXSwgY29sb3I6IHN0cmluZykgPT4ge1xyXG5cdFx0cmV0dXJuIGRhdGEubWFwKCh2YWx1ZSwgaW5kZXgpID0+IHtcclxuXHRcdFx0aWYgKGluZGV4ID09PSBzZWxlY3RlZEluZGV4ICYmIHZhbHVlID4gMCkge1xyXG5cdFx0XHRcdHJldHVybiB7XHJcblx0XHRcdFx0XHR2YWx1ZSxcclxuXHRcdFx0XHRcdGl0ZW1TdHlsZToge1xyXG5cdFx0XHRcdFx0XHRib3JkZXJUeXBlOiAnZGFzaGVkJyxcclxuXHRcdFx0XHRcdFx0Ym9yZGVyV2lkdGg6IDIsXHJcblx0XHRcdFx0XHRcdGJvcmRlckNvbG9yOiBjb2xvclxyXG5cdFx0XHRcdFx0fVxyXG5cdFx0XHRcdH07XHJcblx0XHRcdH1cclxuXHRcdFx0cmV0dXJuIHZhbHVlO1xyXG5cdFx0fSk7XHJcblx0fTtcclxuXHJcblx0Ly8g6auY5LqueOi9tOagh+etvu+8muW9k+WJjemAieS4reaXpeacn+aWh+Wtl+WKoOeyl+WPmOiJslxyXG5cdGNvbnN0IHhBeGlzRGF0YSA9IGNoYXJ0RGF0ZXMudmFsdWUubWFwKChkYXRlLCBpbmRleCkgPT4ge1xyXG5cdFx0aWYgKGluZGV4ID09PSBzZWxlY3RlZEluZGV4KSB7XHJcblx0XHRcdHJldHVybiB7XHJcblx0XHRcdFx0dmFsdWU6IGRhdGUsXHJcblx0XHRcdFx0dGV4dFN0eWxlOiB7XHJcblx0XHRcdFx0XHRjb2xvcjogJyM0MDllZmYnLFxyXG5cdFx0XHRcdFx0Zm9udFdlaWdodDogJ2JvbGQnLFxyXG5cdFx0XHRcdFx0Zm9udFNpemU6IDEzXHJcblx0XHRcdFx0fVxyXG5cdFx0XHR9O1xyXG5cdFx0fVxyXG5cdFx0cmV0dXJuIGRhdGU7XHJcblx0fSk7XHJcblxyXG5cdHJldHVybiB7XHJcblx0XHR0b29sdGlwOiB7XHJcblx0XHRcdHRyaWdnZXI6ICdheGlzJyxcclxuXHRcdFx0YXhpc1BvaW50ZXI6IHsgdHlwZTogJ3NoYWRvdycgfSxcclxuXHRcdFx0Zm9ybWF0dGVyOiAocGFyYW1zOiBhbnlbXSkgPT4ge1xyXG5cdFx0XHRcdGxldCB0aXAgPSBgPHN0cm9uZz4ke3BhcmFtc1swXS5heGlzVmFsdWV9PC9zdHJvbmc+PGJyLz5gO1xyXG5cdFx0XHRcdGxldCB0b3RhbCA9IDA7XHJcblx0XHRcdFx0cGFyYW1zLmZvckVhY2goKHA6IGFueSkgPT4ge1xyXG5cdFx0XHRcdFx0aWYgKHAudmFsdWUgPiAwKSB7XHJcblx0XHRcdFx0XHRcdHRpcCArPSBgJHtwLm1hcmtlcn0gJHtwLnNlcmllc05hbWV9OiAke3AudmFsdWV9aDxici8+YDtcclxuXHRcdFx0XHRcdFx0dG90YWwgKz0gcC52YWx1ZTtcclxuXHRcdFx0XHRcdH1cclxuXHRcdFx0XHR9KTtcclxuXHRcdFx0XHR0aXAgKz0gYDxici8+5ZCI6K6hOiA8c3Ryb25nPiR7dG90YWx9aDwvc3Ryb25nPmA7XHJcblx0XHRcdFx0cmV0dXJuIHRpcDtcclxuXHRcdFx0fSxcclxuXHRcdH0sXHJcblx0XHRsZWdlbmQ6IHtcclxuXHRcdFx0ZGF0YTogW1xyXG5cdFx0XHRcdHsgbmFtZTogdCgndGltZXNoZWV0Qm9hcmQuY2hhcnREcmFmdCcpLCBpY29uOiAncm91bmRSZWN0JyB9LFxyXG5cdFx0XHRcdHsgbmFtZTogdCgndGltZXNoZWV0Qm9hcmQuY2hhcnRSZWplY3RlZCcpLCBpY29uOiAncm91bmRSZWN0JyB9LFxyXG5cdFx0XHRcdHsgbmFtZTogdCgndGltZXNoZWV0Qm9hcmQuY2hhcnRTdWJtaXR0ZWQnKSwgaWNvbjogJ3JvdW5kUmVjdCcgfSxcclxuXHRcdFx0XHR7IG5hbWU6IHQoJ3RpbWVzaGVldEJvYXJkLmNoYXJ0QXBwcm92ZWQnKSwgaWNvbjogJ3JvdW5kUmVjdCcgfSxcclxuXHRcdFx0XSxcclxuXHRcdFx0Ym90dG9tOiAyMixcclxuXHRcdFx0aXRlbVdpZHRoOiAxNCxcclxuXHRcdFx0aXRlbUhlaWdodDogMTAsXHJcblx0XHRcdGl0ZW1HYXA6IDI0LFxyXG5cdFx0fSxcclxuXHRcdGdyaWQ6IHsgbGVmdDogJzMlJywgcmlnaHQ6ICc0JScsIGJvdHRvbTogJzIyJScsIHRvcDogJzQlJywgY29udGFpbkxhYmVsOiB0cnVlIH0sXHJcblx0XHRkYXRhWm9vbTogW1xyXG5cdFx0XHR7XHJcblx0XHRcdFx0dHlwZTogJ3NsaWRlcicsXHJcblx0XHRcdFx0c2hvdzogdHJ1ZSxcclxuXHRcdFx0XHRzdGFydDogMCxcclxuXHRcdFx0XHRlbmQ6IDM1LFxyXG5cdFx0XHRcdGhlaWdodDogMTQsXHJcblx0XHRcdFx0Ym90dG9tOiAyLFxyXG5cdFx0XHRcdGJvcmRlckNvbG9yOiAnI2U1ZTdlYicsXHJcblx0XHRcdFx0ZmlsbGVyQ29sb3I6ICdyZ2JhKDY0LDE1OCwyNTUsMC4xNSknLFxyXG5cdFx0XHRcdGhhbmRsZVN0eWxlOiB7IGNvbG9yOiAnIzQwOWVmZicgfSxcclxuXHRcdFx0fSxcclxuXHRcdF0sXHJcblx0XHR4QXhpczoge1xyXG5cdFx0XHR0eXBlOiAnY2F0ZWdvcnknLFxyXG5cdFx0XHRkYXRhOiB4QXhpc0RhdGEsXHJcblx0XHRcdGF4aXNMYWJlbDogeyBmb250U2l6ZTogMTEgfSxcclxuXHRcdH0sXHJcblx0XHR5QXhpczoge1xyXG5cdFx0XHR0eXBlOiAndmFsdWUnLFxyXG5cdFx0XHRuYW1lOiAn5bel5pe2KGgpJyxcclxuXHRcdFx0bmFtZVRleHRTdHlsZTogeyBmb250U2l6ZTogMTIgfSxcclxuXHRcdH0sXHJcblx0XHRzZXJpZXM6IFtcclxuXHRcdFx0e1xyXG5cdFx0XHRcdG5hbWU6IHQoJ3RpbWVzaGVldEJvYXJkLmNoYXJ0RHJhZnQnKSxcclxuXHRcdFx0XHR0eXBlOiAnYmFyJyxcclxuXHRcdFx0XHRzdGFjazogJ3RvdGFsJyxcclxuXHRcdFx0XHRkYXRhOiBwcm9jZXNzU2VyaWVzRGF0YShjaGFydFNlcmllc0RhdGEudmFsdWUuZHJhZnQsICcjOTA5Mzk5JyksXHJcblx0XHRcdFx0Y29sb3I6ICcjOTA5Mzk5JyxcclxuXHRcdFx0XHRiYXJNYXhXaWR0aDogMjhcclxuXHRcdFx0fSxcclxuXHRcdFx0e1xyXG5cdFx0XHRcdG5hbWU6IHQoJ3RpbWVzaGVldEJvYXJkLmNoYXJ0UmVqZWN0ZWQnKSxcclxuXHRcdFx0XHR0eXBlOiAnYmFyJyxcclxuXHRcdFx0XHRzdGFjazogJ3RvdGFsJyxcclxuXHRcdFx0XHRkYXRhOiBwcm9jZXNzU2VyaWVzRGF0YShjaGFydFNlcmllc0RhdGEudmFsdWUucmVqZWN0ZWQsICcjZjU2YzZjJyksXHJcblx0XHRcdFx0Y29sb3I6ICcjZjU2YzZjJyxcclxuXHRcdFx0XHRiYXJNYXhXaWR0aDogMjhcclxuXHRcdFx0fSxcclxuXHRcdFx0e1xyXG5cdFx0XHRcdG5hbWU6IHQoJ3RpbWVzaGVldEJvYXJkLmNoYXJ0U3VibWl0dGVkJyksXHJcblx0XHRcdFx0dHlwZTogJ2JhcicsXHJcblx0XHRcdFx0c3RhY2s6ICd0b3RhbCcsXHJcblx0XHRcdFx0ZGF0YTogcHJvY2Vzc1Nlcmllc0RhdGEoY2hhcnRTZXJpZXNEYXRhLnZhbHVlLnN1Ym1pdHRlZCwgJyNlNmEyM2MnKSxcclxuXHRcdFx0XHRjb2xvcjogJyNlNmEyM2MnLFxyXG5cdFx0XHRcdGJhck1heFdpZHRoOiAyOFxyXG5cdFx0XHR9LFxyXG5cdFx0XHR7XHJcblx0XHRcdFx0bmFtZTogdCgndGltZXNoZWV0Qm9hcmQuY2hhcnRBcHByb3ZlZCcpLFxyXG5cdFx0XHRcdHR5cGU6ICdiYXInLFxyXG5cdFx0XHRcdHN0YWNrOiAndG90YWwnLFxyXG5cdFx0XHRcdGRhdGE6IHByb2Nlc3NTZXJpZXNEYXRhKGNoYXJ0U2VyaWVzRGF0YS52YWx1ZS5hcHByb3ZlZCwgJyM2N2MyM2EnKSxcclxuXHRcdFx0XHRjb2xvcjogJyM2N2MyM2EnLFxyXG5cdFx0XHRcdGJhck1heFdpZHRoOiAyOFxyXG5cdFx0XHR9LFxyXG5cdFx0XSxcclxuXHR9O1xyXG59KTtcclxuXHJcbi8vIOWIh+aNouaXpeacnzog6Leo5pyI5pe26YeN5paw5Yqg6L295b2T5pyI6K6w5b2VXHJcbndhdGNoKHdvcmtEYXRlLCAodmFsLCBvbGQpID0+IHtcclxuXHRpZiAodmFsICYmIHZhbC5zbGljZSgwLCA3KSAhPT0gKG9sZCB8fCAnJykuc2xpY2UoMCwgNykpIHtcclxuXHRcdGxvYWRSZWNvcmRzKCk7XHJcblx0fVxyXG59KTtcclxuXHJcbm9uTW91bnRlZCgoKSA9PiB7XHJcblx0bG9hZEFsbCgpO1xyXG59KTtcclxuPC9zY3JpcHQ+XHJcblxyXG48c3R5bGUgc2NvcGVkPlxyXG4uYmFja2ZpbGwtZGF0ZS1jZWxsIHtcclxuXHRkaXNwbGF5OiBpbmxpbmUtZmxleDtcclxuXHRhbGlnbi1pdGVtczogY2VudGVyO1xyXG5cdGp1c3RpZnktY29udGVudDogY2VudGVyO1xyXG5cdHdpZHRoOiAyNHB4O1xyXG5cdGhlaWdodDogMjRweDtcclxuXHRib3JkZXItcmFkaXVzOiA1MCU7XHJcblx0YmFja2dyb3VuZC1jb2xvcjogcmdiYSg2NCwgMTU4LCAyNTUsIDAuMTUpO1xyXG5cdGNvbG9yOiAjNDA5ZWZmO1xyXG5cdGZvbnQtd2VpZ2h0OiA2MDA7XHJcbn1cclxuLm91dC1vZi13aW5kb3ctZGF0ZS1jZWxsIHtcclxuXHRkaXNwbGF5OiBpbmxpbmUtZmxleDtcclxuXHRhbGlnbi1pdGVtczogY2VudGVyO1xyXG5cdGp1c3RpZnktY29udGVudDogY2VudGVyO1xyXG5cdG1pbi13aWR0aDogMjhweDtcclxuXHRoZWlnaHQ6IDI4cHg7XHJcblx0Ym9yZGVyLXJhZGl1czogNHB4O1xyXG5cdGJhY2tncm91bmQtY29sb3I6IHZhcigtLWVsLWZpbGwtY29sb3ItZGFya2VyKTtcclxuXHRjb2xvcjogdmFyKC0tZWwtdGV4dC1jb2xvci1kaXNhYmxlZCk7XHJcbn1cclxuLm1pbmktc3RhdC1jYXJkIHtcclxuXHRib3JkZXItcmFkaXVzOiA2cHg7XHJcbn1cclxuLm1pbmktc3RhdC1jYXJkIDpkZWVwKC5lbC1jYXJkX19ib2R5KSB7XHJcblx0cGFkZGluZzogMTRweCAxMnB4O1xyXG5cdGhlaWdodDogMTAwJTtcclxuXHRkaXNwbGF5OiBmbGV4O1xyXG5cdGZsZXgtZGlyZWN0aW9uOiBjb2x1bW47XHJcblx0anVzdGlmeS1jb250ZW50OiBjZW50ZXI7XHJcbn1cclxuLm1pbmktc3RhdC1sYWJlbCB7XHJcblx0Zm9udC1zaXplOiAxMnB4O1xyXG5cdGNvbG9yOiAjOTA5Mzk5O1xyXG5cdGxpbmUtaGVpZ2h0OiAxLjQ7XHJcblx0d2hpdGUtc3BhY2U6IG5vd3JhcDtcclxufVxyXG4ubWluaS1zdGF0LXZhbHVlIHtcclxuXHRmb250LXNpemU6IDIycHg7XHJcblx0Zm9udC13ZWlnaHQ6IDcwMDtcclxuXHRsaW5lLWhlaWdodDogMS4zO1xyXG59XHJcbi5taW5pLXN0YXQtc3ViIHtcclxuXHRmb250LXNpemU6IDExcHg7XHJcblx0Y29sb3I6ICM5MDkzOTk7XHJcblx0bGluZS1oZWlnaHQ6IDEuMztcclxuXHRtYXJnaW4tdG9wOiAycHg7XHJcblx0d2hpdGUtc3BhY2U6IG5vd3JhcDtcclxufVxyXG4ubWluaS1zdGF0LWJsdWUgeyBjb2xvcjogIzQwOWVmZjsgfVxyXG4ubWluaS1zdGF0LWdyZWVuIHsgY29sb3I6ICM2N2MyM2E7IH1cclxuLm1pbmktc3RhdC1wdXJwbGUgeyBjb2xvcjogIzkwNmJmZjsgfVxyXG4ubWluaS1zdGF0LW9yYW5nZSB7IGNvbG9yOiAjZTZhMjNjOyB9XHJcbi5zdGF0LWljb24tYmx1ZSB7IGNvbG9yOiAjNDA5ZWZmOyB9XHJcbi5zdGF0LWljb24tZ3JlZW4geyBjb2xvcjogIzY3YzIzYTsgfVxyXG4uc3RhdC1pY29uLXB1cnBsZSB7IGNvbG9yOiAjOTA2YmZmOyB9XHJcbi5zdGF0LWljb24tb3JhbmdlIHsgY29sb3I6ICNlNmEyM2M7IH1cclxuLmNoYXJ0LWNhcmQge1xyXG5cdGJvcmRlci1yYWRpdXM6IDZweDtcclxufVxyXG4uY2hhcnQtY2FyZCA6ZGVlcCguZWwtY2FyZF9fYm9keSkge1xyXG5cdHBhZGRpbmc6IDRweCAxMnB4IDJweDtcclxufVxyXG48L3N0eWxlPiJdLCJmaWxlIjoiRDovcGlneC1wcm9qZWN0L3JlZmFjdG9yLXVpL3NyYy92aWV3cy9wcm9qZWN0L3RpbWVzaGVldC1ib2FyZC9pbmRleC52dWUifQ==