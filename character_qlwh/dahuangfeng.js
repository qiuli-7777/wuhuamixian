import { lib, game, ui, get, ai, _status } from "../../../noname.js";

/** 大黄蜂（丝）：织者、缚丝、飞针与全部工具 */
/** @type { importCharacterConfig['skill'] } */
const skills = {
	ql_zhizhe: {
		fixed: true,
		superCharlotte: true,
		charlotte: true,
		persevereSkill: true,
		forced: true,
		trigger: {
			player: ["loseAfter", "phaseCancelled", "phaseDrawSkipped", "phaseUseSkipped", "changeHpAfter"],
			source: "damageSource",
			target: "useCardToTargeted",
			global: ["loseAsyncAfter", "gainAfter"],
		},
		filter(event, player, name) {
			const info = get.info("ql_zhizhe");
			if (name == "loseAfter" || name == "loseAsyncAfter" || name == "gainAfter") {
				return info.getLoseNum(event, player, name) > 0;
			}
			if (name == "damageSource") {
				return event.num > 0;
			}
			if (name == "changeHpAfter") {
				return event.num < 0;
			}
			if (name == "useCardToTargeted") {
				return event.player != player && _status.currentPhase == player;
			}
			return true;
		},
		getIndex(event, player, name) {
			const info = get.info("ql_zhizhe");
			if (name == "loseAfter" || name == "loseAsyncAfter" || name == "gainAfter") {
				return info.getLoseNum(event, player, name);
			}
			if (name == "damageSource") {
				return Math.max(0, event.num);
			}
			if (name == "changeHpAfter") {
				return Math.max(0, -event.num);
			}
			return 1;
		},
		getLoseNum(event, player, name) {
			if (!event.getl) {
				return 0;
			}
			if (name == "loseAfter") {
				//被顺手牵羊等“他人获得”路径：内层lose带getlx:false，改由外层的gainAfter结算
				if (event.getlx === false || event.getParent("loseAsync")?.name == "loseAsync") {
					return 0;
				}
			}
			const lose = event.getl(player);
			return lose && Array.isArray(lose.cards2) ? lose.cards2.length : 0;
		},
		async content(event, trigger, player) {
			await get.info("ql_zhizhe").gainRandom(player);
		},
		async gainRandom(player) {
			const info = get.info("ql_zhizhe");
			const rand = Math.random();
			if (rand < 3 / 5) {
				info.gainSilk(player);
			} else if (rand < 4 / 5) {
				await info.gainMask(player);
			} else {
				await info.gainTool(player);
			}
		},
		silkMax(player) {
			return 18 + 3 * get.info("ql_zhizhe").countTool(player, "ql_tool_silkextender");
		},
		//灵丝条：图1空轴=0灵丝，图2满丝=上限，中间按上限分格，横铺在武将牌最上方
		silkBarConfig: {
			width: "card", //"card"=与武将牌同宽；也可直接写像素数
			ratio: 0.2543, //图片高/宽
			insetTop: 0, //距武将牌上边缘
			hpZ: 7, //体力点的层级，压住灵丝条免得血点被盖
			bodyL: 0.0912,
			bodyR: 0.884,
			bandT: 0.0513,
			bandB: 0.8538,
			empty: "extension/五花米线/skin/silk_spool_empty.png",
			full: "extension/五花米线/skin/silk_spool_full.png",
		},
		silkBarWidth(player) {
			const info = get.info("ql_zhizhe");
			const cfg = info.silkBarConfig;
			const avatar = player.node && player.node.avatar;
			if (!avatar) {
				return cfg.width === "card" ? 0 : cfg.width;
			}
			const cardW = avatar.offsetWidth + avatar.offsetLeft * 2;
			if (cfg.width === "card") {
				return cardW;
			}
			return cardW ? Math.min(cfg.width, cardW) : cfg.width;
		},
		silkBarStyle() {
			if (!ui.css) {
				ui.css = {};
			}
			if (ui.css.qlSilkBar) {
				return;
			}
			//不用lib.init.sheet：它按单条规则insertRule，整段样式会抛错
			const style = document.createElement("style");
			style.textContent = `
				.ql-silkbar {
					position: absolute;
					z-index: 6;
					pointer-events: none;
					filter: drop-shadow(0 0 2px rgba(0, 0, 0, 0.85));
				}
				.ql-silkbar > .ql-silkbar-base {
					position: absolute;
					left: 0;
					top: 0;
					width: 100%;
					height: 100%;
				}
				.ql-silkbar > .ql-silkbar-clip {
					position: absolute;
					overflow: hidden;
				}
				.ql-silkbar-clip > .ql-silkbar-fill {
					position: absolute;
				}
				.ql-silkbar-clip > .ql-silkbar-grid {
					position: absolute;
					left: 0;
					top: 0;
					height: 100%;
				}
				.ql-silkbar-grid > .ql-silkbar-cell {
					position: absolute;
					top: 0;
					width: 1px;
					height: 100%;
					background: rgba(46, 38, 38, 0.42);
				}
				.ql-silkbar-clip > .ql-silkbar-edge {
					position: absolute;
					right: 0;
					top: 0;
					width: 5px;
					height: 100%;
					background: linear-gradient(to right, rgba(38, 32, 32, 0), rgba(38, 32, 32, 0.42));
				}
			`;
			document.head.appendChild(style);
			ui.css.qlSilkBar = style;
		},
		createSilkBar(player) {
			const info = get.info("ql_zhizhe");
			const avatar = player.node && player.node.avatar;
			if (!avatar || !avatar.parentNode || typeof document == "undefined") {
				return null;
			}
			let bar = player.node.qlSilkBar;
			if (bar && bar.parentNode) {
				return bar;
			}
			info.silkBarStyle();
			const cfg = info.silkBarConfig;
			bar = document.createElement("div");
			bar.className = "ql-silkbar";
			bar.style.zIndex = cfg.hpZ - 1;
			const base = document.createElement("img");
			base.className = "ql-silkbar-base";
			base.src = cfg.empty;
			bar.appendChild(base);
			const clip = document.createElement("div");
			clip.className = "ql-silkbar-clip";
			const fill = document.createElement("img");
			fill.className = "ql-silkbar-fill";
			fill.src = cfg.full;
			clip.appendChild(fill);
			const grid = document.createElement("div");
			grid.className = "ql-silkbar-grid";
			clip.appendChild(grid);
			const edge = document.createElement("div");
			edge.className = "ql-silkbar-edge";
			clip.appendChild(edge);
			bar.appendChild(clip);
			avatar.parentNode.appendChild(bar);
			player.node.qlSilkBar = bar;
			return bar;
		},
		updateSilkUI(player) {
			const info = get.info("ql_zhizhe");
			const cfg = info.silkBarConfig;
			const bar = info.createSilkBar(player);
			if (!bar) {
				return;
			}
			const avatar = player.node.avatar;
			const W = info.silkBarWidth(player);
			const H = Math.round(W * cfg.ratio);
			const bl = W * cfg.bodyL;
			const bodyW = W * (cfg.bodyR - cfg.bodyL);
			const bt = H * cfg.bandT;
			const bandH = H * (cfg.bandB - cfg.bandT);
			//横铺在武将牌最上方，与牌同宽
			if (W > 0 && avatar.offsetWidth > 0) {
				const inset = Math.round((W - avatar.offsetWidth) / 2);
				bar.style.width = W + "px";
				bar.style.height = H + "px";
				bar.style.left = avatar.offsetLeft - inset + "px";
				bar.style.top = avatar.offsetTop - inset + cfg.insetTop + "px";
				bar.dataset.placed = "1";
			} else if (!bar.dataset.placed && (+bar.dataset.tries || 0) < 20) {
				//武将牌还没显示出来时等一会儿再定位
				bar.dataset.tries = (+bar.dataset.tries || 0) + 1;
				setTimeout(() => info.updateSilkUI(player), 300);
				return;
			}
			//体力点压在灵丝条上面，别被丝线盖住
			if (player.node.hp && cfg.hpZ) {
				player.node.hp.style.zIndex = String(cfg.hpZ);
			}
			const clip = bar.querySelector(".ql-silkbar-clip");
			const fill = bar.querySelector(".ql-silkbar-fill");
			const grid = bar.querySelector(".ql-silkbar-grid");
			clip.style.left = bl + "px";
			clip.style.top = bt + "px";
			clip.style.height = bandH + "px";
			fill.style.left = -bl + "px";
			fill.style.top = -bt + "px";
			fill.style.width = W + "px";
			fill.style.height = H + "px";
			const max = info.silkMax(player);
			const count = player.countMark("ql_zhizhe_silk");
			const cur = Math.min(count, max);
			if (cur <= 0) {
				clip.style.display = "none";
			} else {
				clip.style.display = "";
				clip.style.width = (bodyW * cur) / max + "px";
			}
			if (grid.dataset.max != max || grid.dataset.w != bodyW) {
				grid.dataset.max = max;
				grid.dataset.w = bodyW;
				grid.innerHTML = "";
				grid.style.width = bodyW + "px";
				for (let i = 1; i < max; i++) {
					const cell = document.createElement("div");
					cell.className = "ql-silkbar-cell";
					cell.style.left = ((bodyW * i) / max).toFixed(2) + "px";
					grid.appendChild(cell);
				}
			}
			bar.title = "灵丝 " + count + "/" + max;
		},
		gainSilk(player) {
			const info = get.info("ql_zhizhe");
			if (player.countMark("ql_zhizhe_silk") >= info.silkMax(player)) {
				return;
			}
			player.addMark("ql_zhizhe_silk", 1, false);
			info.updateSilkUI(player);
		},
		gainGreen(player, num = 1) {
			const info = get.info("ql_zhizhe");
			player.addMark("ql_zhizhe_green", num, false);
			while (player.countMark("ql_zhizhe_green") >= 2 && player.countMark("ql_zhizhe_silk") < info.silkMax(player)) {
				player.removeMark("ql_zhizhe_green", 2, false);
				info.gainSilk(player);
			}
		},
		async gainMask(player) {
			player.addMark("ql_zhizhe_mask", 1, false);
			while (player.countMark("ql_zhizhe_mask") >= 4) {
				player.removeMark("ql_zhizhe_mask", 4, false);
				let bonus = 0;
				if (player.maxHp < 10) {
					await player.gainMaxHp();
				} else {
					bonus = 1;
				}
				const recover = player.recoverTo(player.maxHp);
				await recover;
				if (recover.num + bonus > 0) {
					await player.draw(recover.num + bonus);
				}
			}
		},
		toolList() {
			return [
				"ql_tool_druideye",
				"ql_tool_druideyes",
				"ql_tool_lavarock",
				"ql_tool_wardingbell",
				"ql_tool_flowerpod",
				"ql_tool_brokenmask",
				"ql_tool_multisilk",
				"ql_tool_weavelight",
				"ql_tool_silkingneedle",
				"ql_tool_silkextender",
				"ql_tool_silkreserve",
				"ql_tool_gripclaw",
				"ql_tool_twingripclaw",
				"ql_tool_memorycrystal",
				"ql_tool_plundergaff",
				"ql_tool_voltsilk",
				"ql_tool_quicksling",
				"ql_tool_purifyingwreath",
				"ql_tool_longclaw",
				"ql_tool_soullantern",
				"ql_tool_silkmoth",
				"ql_tool_pinbadge",
				"ql_tool_shellshard",
				"ql_tool_thornbracelet",
				"ql_tool_wormpod",
				"ql_tool_shellsack",
				"ql_tool_magnetdie",
				"ql_tool_silkanklet",
			];
		},
		//红色工具：投掷/攻击类道具。壳囊的数量上限接口，目前不设上限，只留这里
		redToolList() {
			return [
				"ql_tool_flowerpod",
				"ql_tool_gripclaw",
				"ql_tool_twingripclaw",
				"ql_tool_plundergaff",
				"ql_tool_voltsilk",
				"ql_tool_quicksling",
				"ql_tool_soullantern",
				"ql_tool_thornbracelet",
			];
		},
		redToolLimit(player) {
			//壳囊的效果未启用：返回Infinity即不限制。要启用时改成 4 + countTool(player,"ql_tool_shellsack")
			return Infinity;
		},
		countRedTool(player) {
			const info = get.info("ql_zhizhe");
			const red = info.redToolList();
			return player.getStorage("ql_zhizhe_tool").filter((id) => red.includes(id)).length;
		},
		countTool(player, id) {
			return player.getStorage("ql_zhizhe_tool").filter((tool) => tool == id).length;
		},
		hasTool(player, id) {
			return get.info("ql_zhizhe").countTool(player, id) > 0;
		},
		addTool(player, id) {
			//工具可以重复获得，直接push，不能走markAuto（内部addArray会去重）
			if (!Array.isArray(player.storage.ql_zhizhe_tool)) {
				player.storage.ql_zhizhe_tool = [];
			}
			player.storage.ql_zhizhe_tool.push(id);
			player.markAuto("ql_zhizhe_tool");
			//储丝延展器会改变灵丝上限，格子和满格图要跟着变
			get.info("ql_zhizhe").updateSilkUI(player);
		},
		removeTool(player, id, num = 1) {
			const storage = player.getStorage("ql_zhizhe_tool");
			for (let i = storage.length - 1; i >= 0 && num > 0; i--) {
				if (storage[i] == id) {
					storage.splice(i, 1);
					num--;
				}
			}
			//空数组时自动切换到 unmarkSkill，非空时刷新标记内容
			player.markAuto("ql_zhizhe_tool");
			get.info("ql_zhizhe").updateSilkUI(player);
		},
		//统一的"是否消耗某工具"询问：标题为是否消耗〖工具名〗，正文为该工具的效果描述
		async askTool(player, id) {
			const info = get.info("ql_zhizhe");
			if (!info.hasTool(player, id)) {
				return false;
			}
			const result = await player
				.chooseBool(`是否消耗${get.translation(id)}`, get.translation(id + "_info"))
				.set("ai", () => true)
				.forResult();
			if (!result.bool) {
				return false;
			}
			info.removeTool(player, id);
			game.log(player, "消耗了", "#g【" + get.translation(id) + "】");
			await info.resourceDraw(player, { tool: 1 });
			//使用任意工具后，花芯囊可以给一名角色两张【毒】（消耗提示放在选目标那一步，选完直接给）
			if (id != "ql_tool_flowerpod") {
				await info.useFlowerpod(player);
			}
			return true;
		},
		async useFlowerpod(player) {
			const info = get.info("ql_zhizhe");
			//【毒】来自用间篇卡包，没启用时直接跳过，不消耗花芯囊也不报错
			if (!lib.card || !lib.card.du) {
				return;
			}
			if (!info.hasTool(player, "ql_tool_flowerpod")) {
				return;
			}
			const result = await player
				.chooseTarget(`是否消耗${get.translation("ql_tool_flowerpod")}：令一名角色获得两张【毒】`, () => true)
				.set("ai", (target) => (target == player ? -1 : 1))
				.forResult();
			if (!result.bool || !result.targets || !result.targets.length) {
				return;
			}
			const target = result.targets[0];
			info.removeTool(player, "ql_tool_flowerpod");
			game.log(player, "消耗了", "#g【" + get.translation("ql_tool_flowerpod") + "】");
			const cards = [game.createCard2("du", "spade", 3), game.createCard2("du", "spade", 4)];
			await target.gain(cards, "gain2");
			game.log(target, "获得了", cards);
			await info.resourceDraw(player, { tool: 1 });
		},
		//每失去3点灵丝或1个工具摸一张牌（灵丝余数累积）
		async resourceDraw(player, { silk = 0, tool = 0 } = {}) {
			let num = tool;
			if (silk > 0) {
				const total = (player.storage.ql_zhizhe_lostsilk || 0) + silk;
				num += Math.floor(total / 3);
				player.storage.ql_zhizhe_lostsilk = total % 3;
			}
			if (num > 0) {
				await player.draw(num);
				game.log(player, "因失去灵丝或工具摸了", num, "张牌");
			}
		},
		//所有扣灵丝的地方统一走这里，保证"每失去3灵丝摸一张牌"能结算
		loseSilk(player, num = 0) {
			if (num <= 0) {
				return;
			}
			const info = get.info("ql_zhizhe");
			player.removeMark("ql_zhizhe_silk", num, false);
			info.updateSilkUI(player);
			return info.resourceDraw(player, { silk: num });
		},
		//净界花环/碎壳坠可涉及的技能范围：允许 charlotte，排除标记、子技能、装备技能与不可失去的本体技
		canMoveSkill(skill) {
			if (skill == "ql_tools") {
				return false;
			}
			const skillInfo = get.info(skill);
			return !!skillInfo && !skillInfo.sub && !skillInfo.mark && !skillInfo.fixed && !skillInfo.superCharlotte && !skillInfo.equipSkill;
		},
		async gainTool(player) {
			const info = get.info("ql_zhizhe");
			let list = info.toolList();
			//红色工具上限接口：上限未启用（Infinity）时这段不生效，壳囊接入后自动按上限过滤
			if (info.countRedTool(player) >= info.redToolLimit(player)) {
				list = list.filter((id) => !info.redToolList().includes(id));
			}
			if (!list.length) {
				game.log(player, "的红色工具已达上限，未能获得新工具");
				return;
			}
			const id = list[Math.floor(Math.random() * list.length)];
			info.addTool(player, id);
			game.log(player, "获得了工具", "#g【" + get.translation(id) + "】");
		},
		//灵丝技能的消耗接口：所有灵丝技能在扣灵丝前调用它
		async getSilkCost(player, base) {
			const info = get.info("ql_zhizhe");
			let cost = base;
			if (info.hasTool(player, "ql_tool_silkreserve") && (await info.askTool(player, "ql_tool_silkreserve"))) {
				return 0;
			}
			if (info.hasTool(player, "ql_tool_silkingneedle") && cost > 0 && (await info.askTool(player, "ql_tool_silkingneedle"))) {
				cost--;
			}
			if (info.hasTool(player, "ql_tool_silkmoth") && player.hp >= player.maxHp && cost > 0) {
				cost--;
			}
			return Math.max(0, cost);
		},
		//灵丝技能的回血接口
		async getSilkRecover(player, base) {
			const info = get.info("ql_zhizhe");
			let num = base;
			if (info.hasTool(player, "ql_tool_multisilk") && (await info.askTool(player, "ql_tool_multisilk"))) {
				num++;
			}
			return num;
		},
		//灵丝技能结算后的接口：目前接护佑钟与爪镜，后续新增的灵丝技能直接调用本函数
		async afterSilkSkill(player) {
			const info = get.info("ql_zhizhe");
			const bells = info.countTool(player, "ql_tool_wardingbell");
			if (bells > 0) {
				if (!player.hasSkill("ql_tool_bell")) {
					player.addSkill("ql_tool_bell");
				}
				player.addMark("ql_tool_bell", bells, false);
				game.log(player, "获得了", "#g" + bells + "层护佑");
			}
			if (info.hasTool(player, "ql_tool_gripclaw") && (await info.askTool(player, "ql_tool_gripclaw"))) {
				const result = await player
					.chooseTarget("【爪镜】：选择一名攻击范围内的角色", (card, playerx, target) => target != playerx && playerx.inRange(target))
					.set("ai", (target) => get.effect(target, { name: "sha" }, player, player))
					.forResult();
				if (result.bool && result.targets && result.targets.length) {
					const target = result.targets[0];
					await target.damage(1);
					target.addTempSkill("ql_tool_grip_ban", { global: "phaseAfter" });
				}
			}
			if (info.hasTool(player, "ql_tool_twingripclaw") && (await info.askTool(player, "ql_tool_twingripclaw"))) {
				const result = await player
					.chooseTarget("【双生爪镜】：选择一名其他角色", (card, playerx, target) => target != playerx)
					.set("ai", (target) => get.effect(target, { name: "sha" }, player, player))
					.forResult();
				if (result.bool && result.targets && result.targets.length) {
					const target = result.targets[0];
					await target.damage(2);
					target.addTempSkill("ql_tool_grip_ban", { global: "phaseAfter" });
				}
			}
		},
		init(player, skill) {
			player.addSkill(["ql_zhizhe_mask", "ql_zhizhe_tool", "ql_zhizhe_green"]);
			//灵丝不走标记，改画成线轴灵丝条
			get.info("ql_zhizhe").updateSilkUI(player);
		},
		onremove(player, skill) {
			player.removeSkill(["ql_zhizhe_mask", "ql_zhizhe_tool", "ql_zhizhe_green"]);
			if (player.node && player.node.qlSilkBar) {
				player.node.qlSilkBar.remove();
				delete player.node.qlSilkBar;
			}
			if (player.node && player.node.hp) {
				player.node.hp.style.zIndex = "";
			}
		},
		subSkill: {
			mask: {
				charlotte: true,
				mark: true,
				marktext: "碎",
				intro: {
					name: "面具碎片",
					markcount: "mark",
					content: "mark",
				},
			},
			green: {
				charlotte: true,
				mark: true,
				marktext: "绿",
				intro: {
					name: "绿液",
					markcount: "mark",
					content: "mark",
				},
			},
			tool: {
				charlotte: true,
				mark: true,
				marktext: "具",
				intro: {
					name: "工具",
					markcount: "mark",
					content(storage) {
						if (!Array.isArray(storage) || !storage.length) {
							return "没有工具";
						}
						const counts = {};
						for (const id of storage) {
							counts[id] = (counts[id] || 0) + 1;
						}
						return Object.keys(counts)
							.map((id) => get.translation(id) + (counts[id] > 1 ? "×" + counts[id] : ""))
							.join("、");
					},
				},
			},
		},
	},
	ql_fusi: {
		enable: "phaseUse",
		trigger: {
			player: "dying",
		},
		filter(event, player) {
			const info = get.info("ql_zhizhe");
			if (player.hp >= player.maxHp) {
				return false;
			}
			if (info.hasTool(player, "ql_tool_silkreserve")) {
				return true;
			}
			let need = 9;
			if (info.hasTool(player, "ql_tool_silkingneedle")) {
				need--;
			}
			if (info.hasTool(player, "ql_tool_silkmoth") && player.hp >= player.maxHp) {
				need--;
			}
			return player.countMark("ql_zhizhe_silk") >= Math.max(0, need);
		},
		async content(event, trigger, player) {
			const info = get.info("ql_zhizhe");
			const silk = player.countMark("ql_zhizhe_silk");
			const cost = await info.getSilkCost(player, 9);
			if (cost > silk) {
				game.log(player, "的灵丝不足，【缚丝】未能发动");
				return;
			}
			if (cost > 0) {
				await info.loseSilk(player, cost);
			}
			const num = await info.getSilkRecover(player, 3);
			await player.recover(num);
			await info.afterSilkSkill(player);
		},
		ai: {
			order: 9,
			result: {
				player: 2,
			},
		},
	},
	ql_feizhen: {
		enable: ["chooseToUse", "chooseToRespond"],
		filterCard: () => false,
		selectCard: 0,
		viewAs(cards, player) {
			const info = get.info("ql_feizhen");
			const event = _status.event;
			const list = (event && event._ql_feizhen) || info.getList(event, player);
			if (list[0] == "shan") {
				return {
					name: "shan",
					isCard: true,
				};
			}
			return {
				name: "sha",
				isCard: true,
				ql_feizhen: true,
			};
		},
		filter(event, player) {
			if (event.skill == "ql_feizhen") {
				return true;
			}
			const list = get.info("ql_feizhen").getList(event, player);
			event._ql_feizhen = list.length ? list : null;
			return list.length > 0;
		},
		getList(event, player) {
			const used = player.getStorage("ql_feizhen_used");
			const filterCard = (event && event._backup && event._backup.filterCard) || (event && event.filterCard);
			return ["sha", "shan"].filter((name) => {
				if (used.includes(name)) {
					return false;
				}
				const card = {
					name,
					isCard: true,
				};
				if (name == "sha") {
					card.ql_feizhen = true;
				}
				if (typeof filterCard != "function") {
					return true;
				}
				if (!filterCard(get.autoViewAs(card, "unsure"), player, event)) {
					return false;
				}
				if (event.name == "chooseToRespond") {
					return true;
				}
				if (name == "shan") {
					return event.type != "phase";
				}
				return player.hasUseTarget(new lib.element.VCard(card));
			});
		},
		mod: {
			cardUsable(card, player, num) {
				if (card && card.name == "sha" && card.ql_feizhen) {
					return Infinity;
				}
			},
		},
		group: ["ql_feizhen_after", "ql_feizhen_nocount"],
		ai: {
			order(item, player) {
				return Math.max(get.order({ name: "sha" }, player), get.order({ name: "shan" }, player)) + 0.1;
			},
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag) {
				return !player.getStorage("ql_feizhen_used").includes(tag == "respondSha" ? "sha" : "shan");
			},
		},
	},
	ql_feizhen_after: {
		charlotte: true,
		silent: true,
		trigger: {
			player: ["useCard", "respond", "useCardAfter", "respondAfter"],
		},
		filter(event, player) {
			return event.skill == "ql_feizhen" && ["sha", "shan"].includes(event.card?.name);
		},
		async content(event, trigger, player) {
			if (event.triggername == "useCard" || event.triggername == "respond") {
				player.addTempSkill("ql_feizhen_used");
				player.markAuto("ql_feizhen_used", trigger.card.name);
				return;
			}
			const num = player.countCards("h");
			if (num > 3) {
				await player.chooseToDiscard("h", num - 3, true);
			} else if (num < 3) {
				await player.draw(3 - num);
			}
		},
	},
	ql_feizhen_nocount: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		firstDo: true,
		trigger: {
			player: "useCard1",
		},
		filter(event, player) {
			return event.skill == "ql_feizhen" && event.card?.name == "sha" && event.addCount !== false;
		},
		async content(event, trigger, player) {
			trigger.addCount = false;
			const stat = player.getStat().card;
			if (typeof stat[trigger.card.name] == "number") {
				stat[trigger.card.name]--;
			}
			game.log(trigger.card, "不计入次数");
		},
	},
	ql_feizhen_used: {
		charlotte: true,
		onremove: true,
	},
	ql_tools: {
		charlotte: true,
		silent: true,
		group: [
			"ql_tool_druideye",
			"ql_tool_druideyes",
			"ql_tool_lavarock",
			"ql_tool_wardingbell",
			"ql_tool_flowerpod",
			"ql_tool_brokenmask",
			"ql_tool_multisilk",
			"ql_tool_weavelight",
			"ql_tool_weavelight_check",
			"ql_tool_silkingneedle",
			"ql_tool_silkextender",
			"ql_tool_silkreserve",
			"ql_tool_gripclaw",
			"ql_tool_twingripclaw",
			"ql_tool_memorycrystal",
			"ql_tool_plundergaff",
			"ql_tool_voltsilk",
			"ql_tool_quicksling",
			"ql_tool_purifyingwreath",
			"ql_tool_longclaw",
			"ql_tool_soullantern",
			"ql_tool_silkmoth",
			"ql_tool_pinbadge",
			"ql_tool_shellshard",
			"ql_tool_thornbracelet",
			"ql_tool_thornbracelet_atk",
			"ql_tool_wormpod",
			"ql_tool_shellsack",
			"ql_tool_magnetdie",
			"ql_tool_silkanklet",
		],
	},
	ql_tool_druideye: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		trigger: {
			player: "damageEnd",
		},
		filter(event, player) {
			return event.num > 0 && get.info("ql_zhizhe").hasTool(player, "ql_tool_druideye");
		},
		async content(event, trigger, player) {
			const info = get.info("ql_zhizhe");
			if (await info.askTool(player, "ql_tool_druideye")) {
				info.gainGreen(player, 1);
			}
		},
	},
	ql_tool_druideyes: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		trigger: {
			player: "damageEnd",
		},
		filter(event, player) {
			return event.num > 0 && get.info("ql_zhizhe").hasTool(player, "ql_tool_druideyes");
		},
		async content(event, trigger, player) {
			const info = get.info("ql_zhizhe");
			if (await info.askTool(player, "ql_tool_druideyes")) {
				info.gainGreen(player, 2);
			}
		},
	},
	ql_tool_lavarock: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		trigger: {
			player: "damageBegin3",
		},
		filter(event, player) {
			return event.nature == "fire" && event.num > 1 && get.info("ql_zhizhe").hasTool(player, "ql_tool_lavarock");
		},
		async content(event, trigger, player) {
			if (await get.info("ql_zhizhe").askTool(player, "ql_tool_lavarock")) {
				trigger.num = Math.floor(trigger.num / 2);
			}
		},
	},
	ql_tool_wardingbell: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		trigger: {
			player: "damageBegin4",
		},
		filter(event, player) {
			return event.num > 0 && player.countMark("ql_tool_bell") > 0;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseBool("是否消耗一层护佑", get.translation("ql_tool_wardingbell_info"))
				.set("ai", () => true)
				.forResult();
			if (!result.bool) {
				return;
			}
			const num = trigger.num;
			const nature = trigger.nature;
			const source = trigger.source;
			player.removeMark("ql_tool_bell", 1, false);
			trigger.num = 0;
			//反弹伤害的伤害来源直接是受伤角色本人，因此无来源伤害无法反弹
			if (source && source != player && source.isAlive()) {
				game.log(player, "反弹了", num, "点伤害给", source);
				await source.damage(num, nature, player);
			}
		},
	},
	ql_tool_flowerpod: {
		charlotte: true,
		silent: true,
		//效果在 ql_zhizhe.useFlowerpod 中结算：使用任意工具后，选目标时提示消耗，选完直接给两张【毒】
	},
	ql_tool_brokenmask: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		trigger: {
			player: "damageBegin4",
		},
		filter(event, player) {
			return event.num > 0 && event.num >= player.hp && get.info("ql_zhizhe").hasTool(player, "ql_tool_brokenmask");
		},
		async content(event, trigger, player) {
			if (await get.info("ql_zhizhe").askTool(player, "ql_tool_brokenmask")) {
				trigger.num = 0;
				game.log(player, "抵消了此次致命伤害");
			}
		},
	},
	ql_tool_multisilk: {
		charlotte: true,
		silent: true,
		//效果在 ql_zhizhe.getSilkRecover 中结算
	},
	ql_tool_weavelight: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		firstDo: true,
		trigger: {
			global: "damageBegin3",
		},
		filter(event, player) {
			return event.num > 0 && get.info("ql_zhizhe").hasTool(player, "ql_tool_weavelight");
		},
		async content(event, trigger, player) {
			trigger._ql_weavelight = trigger.num;
		},
	},
	ql_tool_weavelight_check: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		lastDo: true,
		trigger: {
			global: "damageBegin4",
		},
		filter(event, player) {
			if (!get.info("ql_zhizhe").hasTool(player, "ql_tool_weavelight")) {
				return false;
			}
			if (event._ql_weavelight == null || event._ql_weavelight_done) {
				return false;
			}
			return event.num <= 0 || event.num < event._ql_weavelight;
		},
		async content(event, trigger, player) {
			trigger._ql_weavelight_done = true;
			const info = get.info("ql_zhizhe");
			if (!(await info.askTool(player, "ql_tool_weavelight"))) {
				return;
			}
			await info.gainRandom(player);
		},
	},
	ql_tool_silkingneedle: {
		charlotte: true,
		silent: true,
		//效果在 ql_zhizhe.getSilkCost 中结算
	},
	ql_tool_silkextender: {
		charlotte: true,
		silent: true,
		//效果在 ql_zhizhe.silkMax 中结算
	},
	ql_tool_silkreserve: {
		charlotte: true,
		silent: true,
		//效果在 ql_zhizhe.getSilkCost 中结算
	},
	ql_tool_gripclaw: {
		charlotte: true,
		silent: true,
		//效果在 ql_zhizhe.afterSilkSkill 中结算
	},
	ql_tool_twingripclaw: {
		charlotte: true,
		silent: true,
		//效果在 ql_zhizhe.afterSilkSkill 中结算
	},
	ql_tool_memorycrystal: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		trigger: {
			player: "damageEnd",
		},
		filter(event, player) {
			return event.num > 0 && get.info("ql_zhizhe").hasTool(player, "ql_tool_memorycrystal");
		},
		async content(event, trigger, player) {
			const info = get.info("ql_zhizhe");
			if (!(await info.askTool(player, "ql_tool_memorycrystal"))) {
				return;
			}
			const card = game.createCard2("ql_jiyi_jingshi", "diamond", 1 + Math.floor(Math.random() * 13));
			await player.gain(card, "gain2");
		},
	},
	ql_tool_plundergaff: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		trigger: {
			source: ["damageBegin3", "damageSource"],
			player: ["useCard", "useCardAfter"],
		},
		filter(event, player, name) {
			const info = get.info("ql_zhizhe");
			if (!info.hasTool(player, "ql_tool_plundergaff")) {
				return false;
			}
			if (name == "damageBegin3") {
				return event.source == player && !!event.card && get.tag(event.card, "damage") > 0;
			}
			if (name == "damageSource") {
				return event.source == player && !!event.card && event.card == player.storage._ql_gaff;
			}
			if (name == "useCard") {
				return get.tag(event.card, "damage") > 0;
			}
			return !!event.card && event.card == player.storage._ql_gaff;
		},
		async content(event, trigger, player) {
			if (event.triggername == "damageBegin3") {
				trigger.num += 1;
				return;
			}
			if (event.triggername == "damageSource") {
				player.storage._ql_gaff_hit = true;
				await player.draw(1);
				return;
			}
			if (event.triggername == "useCard") {
				player.storage._ql_gaff = trigger.card;
				player.storage._ql_gaff_hit = false;
				return;
			}
			const targets = (trigger.targets || []).slice();
			const hit = !!player.storage._ql_gaff_hit;
			delete player.storage._ql_gaff;
			delete player.storage._ql_gaff_hit;
			if (hit || !targets.length) {
				return;
			}
			const result = await player
				.chooseTarget("【撬赃钩】：获得一名目标的一张牌", (card, playerx, target) => targets.includes(target) && target.countCards("he") > 0)
				.forResult();
			if (!result.bool || !result.targets || !result.targets.length) {
				return;
			}
			const target = result.targets[0];
			const cards = target.getCards("he");
			if (cards.length) {
				await player.gain(cards.randomGet(), "gain2");
				game.log(player, "获得了", target, "的一张牌");
			}
		},
	},
	ql_tool_voltsilk: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		trigger: {
			source: "damageBegin3",
		},
		filter(event, player) {
			return !event.card && event.num > 0 && get.info("ql_zhizhe").hasTool(player, "ql_tool_voltsilk");
		},
		async content(event, trigger, player) {
			if (!(await get.info("ql_zhizhe").askTool(player, "ql_tool_voltsilk"))) {
				return;
			}
			trigger.nature = "thunder";
			trigger.num *= 2;
			game.log(player, "【伏特丝】将伤害改为雷电伤害且翻倍");
		},
	},
	ql_tool_quicksling: {
		charlotte: true,
		silent: true,
		//速射索：投掷红色道具数量+1。本体没有"投掷道具"系统，效果接口留在这里，接入后在此结算
	},
	ql_tool_purifyingwreath: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		trigger: {
			player: "useSkillAfter",
		},
		filter(event, player) {
			const info = get.info("ql_zhizhe");
			if (!info.hasTool(player, "ql_tool_purifyingwreath")) {
				return false;
			}
			if (player.getSkills().some((skill) => info.canMoveSkill(skill))) {
				return true;
			}
			return info.toolList().some((id) => id != "ql_tool_purifyingwreath" && info.hasTool(player, id));
		},
		async content(event, trigger, player) {
			const info = get.info("ql_zhizhe");
			if (!(await info.askTool(player, "ql_tool_purifyingwreath"))) {
				return;
			}
			const list = player
				.getSkills()
				.filter((skill) => info.canMoveSkill(skill))
				.map((skill) => [skill, get.translation(skill)]);
			//工具按持有张数参加选择，标签加“工具”前缀以便与技能区分
			for (const id of info.toolList()) {
				if (info.hasTool(player, id)) {
					list.push([id, "工具·" + get.translation(id)]);
				}
			}
			if (!list.length) {
				return;
			}
			const result = await player.chooseControl(list.map((item) => item[1])).set("prompt", "选择失去一个技能或工具").forResult();
			const found = list.find((item) => item[1] == result.control);
			if (found) {
				if (info.toolList().includes(found[0]) && info.hasTool(player, found[0])) {
					info.removeTool(player, found[0]);
					game.log(player, "失去了工具", "#g【" + get.translation(found[0]) + "】");
					await info.resourceDraw(player, { tool: 1 });
				} else {
					await player.removeSkill(found[0]);
					game.log(player, "失去了技能", "#g【" + found[1] + "】");
				}
			}
		},
	},
	ql_tool_longclaw: {
		charlotte: true,
		silent: true,
		mod: {
			targetInRange(card, player, target) {
				if (get.info("ql_zhizhe").hasTool(player, "ql_tool_longclaw")) {
					return true;
				}
			},
		},
	},
	ql_tool_soullantern: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		trigger: {
			global: "phaseBegin",
		},
		filter(event, player) {
			return player.countMark("ql_zhizhe_silk") > 0 && get.info("ql_zhizhe").hasTool(player, "ql_tool_soullantern");
		},
		async content(event, trigger, player) {
			const info = get.info("ql_zhizhe");
			if (player.countMark("ql_zhizhe_silk") < 1) {
				return;
			}
			if (!(await info.askTool(player, "ql_tool_soullantern"))) {
				return;
			}
			await info.loseSilk(player, 1);
			const choose = await player
				.chooseTarget("【灵火提灯】：选择一名角色", () => true)
				.set("ai", (target) => get.effect(target, { name: "sha" }, player, player))
				.forResult();
			if (choose.bool && choose.targets && choose.targets.length) {
				await choose.targets[0].damage(1, "fire", player);
			}
		},
	},
	ql_tool_silkmoth: {
		charlotte: true,
		silent: true,
		//效果在 ql_zhizhe.getSilkCost 中结算
	},
	ql_tool_pinbadge: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		trigger: {
			player: ["useCard", "useCardAfter"],
			source: "damageBegin3",
		},
		filter(event, player, name) {
			const info = get.info("ql_zhizhe");
			if (!info.hasTool(player, "ql_tool_pinbadge")) {
				return false;
			}
			if (name == "damageBegin3") {
				return !!player.storage._ql_pin_card && event.card == player.storage._ql_pin_card;
			}
			return true;
		},
		async content(event, trigger, player) {
			const info = get.info("ql_zhizhe");
			if (event.triggername == "damageBegin3") {
				if (!(await info.askTool(player, "ql_tool_pinbadge"))) {
					return;
				}
				trigger.num += 1;
				return;
			}
			const isDamage = get.tag(trigger.card, "damage") > 0;
			if (event.triggername == "useCard") {
				delete player.storage._ql_pin_card;
				if (player.storage._ql_pin_last == "nodamage" && isDamage) {
					player.storage._ql_pin_card = trigger.card;
				}
				return;
			}
			const last = player.storage._ql_pin_last;
			player.storage._ql_pin_last = isDamage ? "damage" : "nodamage";
			delete player.storage._ql_pin_card;
			if (last == "nodamage" && !isDamage) {
				if (!(await info.askTool(player, "ql_tool_pinbadge"))) {
					return;
				}
				await player.draw(1);
				game.log(player, "【针徽】摸了一张牌");
			}
		},
	},
	ql_tool_shellshard: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		trigger: {
			global: "dieAfter",
		},
		filter(event, player) {
			return event.player != player && get.info("ql_zhizhe").hasTool(player, "ql_tool_shellshard");
		},
		async content(event, trigger, player) {
			const info = get.info("ql_zhizhe");
			if (!(await info.askTool(player, "ql_tool_shellshard"))) {
				return;
			}
			await player.draw(3);
			const skills = trigger.player.getSkills().filter((skill) => info.canMoveSkill(skill));
			if (!skills.length) {
				return;
			}
			const list = skills.map((skill) => [skill, get.translation(skill)]);
			const result = await player.chooseControl(list.map((item) => item[1])).set("prompt", "获得其一个技能").forResult();
			const found = list.find((item) => item[1] == result.control);
			if (found) {
				player.addSkill(found[0]);
				game.log(player, "获得了技能", "#g【" + found[1] + "】");
			}
		},
	},
	ql_tool_thornbracelet: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		trigger: {
			player: "damageBegin3",
		},
		filter(event, player) {
			return event.nature == "fire" && event.num > 0 && get.info("ql_zhizhe").hasTool(player, "ql_tool_thornbracelet");
		},
		async content(event, trigger, player) {
			if (!(await get.info("ql_zhizhe").askTool(player, "ql_tool_thornbracelet"))) {
				return;
			}
			trigger.num *= 2;
			game.log(player, "【荆棘手环】令受到的火焰伤害翻倍");
		},
	},
	ql_tool_thornbracelet_atk: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		trigger: {
			source: "damageBegin3",
		},
		filter(event, player) {
			return event.source == player && event.num > 0 && get.info("ql_zhizhe").hasTool(player, "ql_tool_thornbracelet");
		},
		async content(event, trigger, player) {
			if (!(await get.info("ql_zhizhe").askTool(player, "ql_tool_thornbracelet"))) {
				return;
			}
			trigger.num += 1;
			game.log(player, "【荆棘手环】令造成的伤害+1");
		},
	},
	ql_tool_wormpod: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		trigger: {
			player: "die",
		},
		filter(event, player) {
			return (
				player.countCards("h") > 0 &&
				get.info("ql_zhizhe").hasTool(player, "ql_tool_wormpod") &&
				game.hasPlayer((current) => current != player && current.isAlive())
			);
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget("【亡虫囊】：将全部手牌交给一名角色", (card, playerx, target) => target != playerx)
				.forResult();
			if (!result.bool || !result.targets || !result.targets.length) {
				return;
			}
			const target = result.targets[0];
			const cards = player.getCards("h");
			if (!cards.length) {
				return;
			}
			get.info("ql_zhizhe").removeTool(player, "ql_tool_wormpod");
			await target.gain(cards, "gain2");
			game.log(player, "将全部手牌交给了", target);
		},
	},
	ql_tool_shellsack: {
		charlotte: true,
		silent: true,
		//壳囊：提高红色工具数量上限。效果暂未启用，接口在 ql_zhizhe.redToolLimit
	},
	ql_tool_magnetdie: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		trigger: {
			player: "damageBegin4",
		},
		filter(event, player) {
			return event.num > 0 && get.info("ql_zhizhe").hasTool(player, "ql_tool_magnetdie");
		},
		async content(event, trigger, player) {
			const info = get.info("ql_zhizhe");
			const step = Math.min(6, (player.storage.ql_zhizhe_magnet || 0) + 1);
			if (Math.random() >= step / 6) {
				//没触发就留着，概率继续累加
				player.storage.ql_zhizhe_magnet = step;
				game.log(player, "【磁石骰】未能免疫，下次免疫概率提升至", "#g" + step + "/6");
				return;
			}
			//攒下的概率兑现时才消耗骰子，消耗后新骰子从头 1/6 算起
			if (await info.askTool(player, "ql_tool_magnetdie")) {
				trigger.num = 0;
				player.storage.ql_zhizhe_magnet = 0;
				game.log(player, "【磁石骰】免疫了此次伤害");
			} else {
				player.storage.ql_zhizhe_magnet = step;
			}
		},
	},
	ql_tool_silkanklet: {
		charlotte: true,
		silent: true,
		forced: true,
		popup: false,
		trigger: {
			player: "drawBegin",
		},
		filter(event, player) {
			const info = get.info("ql_zhizhe");
			if (event.num <= 0 || event._ql_anklet || player.storage._ql_anklet_busy) {
				return false;
			}
			return info.hasTool(player, "ql_tool_silkanklet") && player.countMark("ql_zhizhe_silk") > 0;
		},
		async content(event, trigger, player) {
			const info = get.info("ql_zhizhe");
			trigger._ql_anklet = true;
			const result = await player
				.chooseBool("是否消耗1点灵丝额外摸一张牌", get.translation("ql_tool_silkanklet_info"))
				.set("ai", () => true)
				.forResult();
			if (!result.bool) {
				return;
			}
			//直接把这一摸的张数+1，不再另开一次摸牌
			player.storage._ql_anklet_busy = true;
			try {
				await info.loseSilk(player, 1);
				trigger.num += 1;
				game.log(player, "【丝速脚环】消耗1点灵丝，本次多摸一张牌");
			} finally {
				delete player.storage._ql_anklet_busy;
			}
		},
	},
	ql_tool_bell: {
		charlotte: true,
		onremove: true,
		mark: true,
		marktext: "护",
		intro: {
			name: "护佑",
			markcount: "mark",
			content: "mark",
		},
	},
	ql_tool_grip_ban: {
		charlotte: true,
		silent: true,
		mark: true,
		marktext: "禁",
		intro: {
			name: "爪镜",
			content: "本回合不能使用或打出牌",
		},
		mod: {
			cardEnabled() {
				return false;
			},
			cardRespondable() {
				return false;
			},
		},
	},
	ql_jiyi_jingshi_skill: {
		equipSkill: true,
		silent: true,
		forced: true,
		popup: false,
		trigger: {
			global: "phaseBegin",
		},
		filter(event, player) {
			return (
				event.player == player &&
				player.countCards("h") > 0 &&
				player.hasCard((card) => card.name == "ql_jiyi_jingshi", "e")
			);
		},
		async content(event, trigger, player) {
			if (!player.hasCard((card) => card.name == "ql_jiyi_jingshi", "e")) {
				return;
			}
			const card = player.getCards("h").randomGet();
			if (!card) {
				return;
			}
			await player.lose(card, ui.discardPile, "visible");
			game.log(player, "因【记忆晶石】随机弃置了", card);
		},
	},
};

export default skills;
