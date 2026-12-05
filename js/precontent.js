import { lib, game, ui, get, ai, _status } from "../../../noname.js";
import { gelinPack } from "../gelin/gelin.js";
import { characterPack } from "../character_qlwh/index.js";
import '../function/Win/win.js';
import '../function/connect/chooseCharacterOL.js';
import '../function/connect/changeCard.js';
export async function precontent(config, pack) {
	// ← 接收配置参数
	//新建势力
	game.addGroup("hua", "华", "物华弥新", { color: "#FF00FF" });
	game.addGroup("meng", "联盟", "英雄联盟", { color: "#4169E1" });
	game.addGroup("ql_door", "门", "天涯门", { color: "#F4E50D" });
	gelinPack(lib, game, ui, get, ai, _status, "五花米线");
	//手动皮切
	lib.message.server.changeSkin_qlwh = function(...args) {
		if (lib.node.observing.includes(this)) {
			return;
		}
		const player = lib.playerOL[this.id];
		player.changeSkin(...args);
	}
	lib.arenaReady.push(function () {
		if (lib.hooks.refreshSkin && !lib.hooks.refreshSkin.some(i => i.name == "changeSkin")) {
			const changeSkin = function (name, skin) {
				if ((get.nameList(game.me) || []).includes(name) && game.me.skin.name != skin) {
					if (game.online) {
						game.send("changeSkin_qlwh", { characterName: name }, skin);
					} else {
						game.me.changeSkin({ characterName: name }, skin);
					}
				}
			};
			lib.hooks.refreshSkin.push(changeSkin);
		}
	});
	//导入五花米线武将包
	let skinCheck = true,
		characterSkinList;
	let [files] = await game.promises.getFileList(`extension/五花米线`);
	if (!files.some(file => file == "skin")) {
		skinCheck = false;
	} else {
		let [files] = await game.promises.getFileList(`extension/五花米线/skin`);
		if (!files.some(file => file == "image")) {
			skinCheck = false;
		}
	}
	if (skinCheck) {
		characterSkinList = (await game.promises.getFileList(`extension/五花米线/skin/image`))[0];
	}
	for (let packName in characterPack) {
		const pack = characterPack[packName];
		if (skinCheck) {
			for (let character in pack.character) {
				if (!characterSkinList.includes(character)) {
					continue;
				}
				if (!("characterSubstitute" in pack)) {
					pack.characterSubstitute = {};
				}
				if (!(character in pack.characterSubstitute)) {
					pack.characterSubstitute[character] = [];
				}
				const [folders, files] = await game.promises.getFileList(`extension/五花米线/skin/image/${character}`);
				if (files.length) {
					for (let file of files) {
						let skinName = `${character}_${get.pinyin(file.slice(0, -4), false).join("")}`;
						pack.characterSubstitute[character].push([skinName, [`${lib.device || lib.node ? "ext:" : "db:extension-"}五花米线/skin/image/${character}/${file}`]]);
					}
				}
			}
		}
		//导入武将包（包含皮肤）
		await game.import("character", function () {
			return pack;
		});
	}
	//导入五花米线卡牌包
	const qlwhCardResult = await import(`../character_qlwh/cardPack.js`).catch(e => alert(`在导入卡牌包“五花米线”时出现错误:\n${e.stack}`));
	const { cardPack: qlwhCardPack } = qlwhCardResult;
	if (qlwhCardPack) {
		for (const cardName in qlwhCardPack.card) {
			var card = qlwhCardPack.card[cardName];
			if (card.fullskin) {
				card.image = `ext:五花米线/skin/${cardName}.png`;
			}
			/*if (card.audio === true) {
			  card.audio = `ext:${extname}`;
			}*/
		}
	}
	game.import("card", () => qlwhCardPack);
	lib.config.all.cards.push("qlwh_card");
	//导入天涯门武将包
	let result = await import(`../character_tym/index.js`).catch(e => alert(`在导入武将包“天涯门”时出现错误:\n${e.stack}`));
	const { characterPack: tymPack } = result;
	if (tymPack) {
		//统一加substitute图片路径
		for (const name in tymPack.characterSubstitute) {
			const info = tymPack.characterSubstitute[name];
			info.forEach(list => list[1].push(`ext:五花米线/skin/${list[0]}.jpg`));
		}
		for (let name in tymPack.character) {
			let info = tymPack.character[name];
			//加入原画和阵亡语音
			info.img ??= `extension/五花米线/skin/${name}.jpg`;
			info.dieAudios ??= [`ext:五花米线/audio/die/${name}.mp3`];
			//补上前缀
			const names = tymPack.translate[name];
			const list = names?.split("|");
			if (list?.length > 1) {
				tymPack.translate[name] = list.join("");
				tymPack.translate[name + "_prefix"] = list.slice(0, list.length - 1).join("|");
			}
		}
		game.import("character", () => tymPack);
	}
	//导入墨风雅韵武将包
	result = await import(`../character_mfyy/index.js`).catch(e => alert(`在导入武将包“墨风雅韵”时出现错误:\n${e.stack}`));
	let { characterPack: mfyyPack } = result;
	if (mfyyPack) {
		//统一加substitute图片路径
		for (const name in mfyyPack.characterSubstitute) {
			const info = mfyyPack.characterSubstitute[name];
			info.forEach(list => list[1].push(`ext:五花米线/skin/${list[0]}.jpg`));
		}
		for (let name in mfyyPack.character) {
			let info = mfyyPack.character[name];
			//加入原画和阵亡语音
			info.img ??= `extension/五花米线/skin/${name}.jpg`;
			info.dieAudios ??= [`ext:五花米线/audio/die/${name}.mp3`];
			//补上前缀
			const names = mfyyPack.translate[name];
			const list = names?.split("|");
			if (list?.length > 1) {
				mfyyPack.translate[name] = list.join("");
				mfyyPack.translate[name + "_prefix"] = list.slice(0, list.length - 1).join("|");
			}
		}
		game.import("character", () => mfyyPack);
	}
	//月相
	((game.changeMoon = function (name) {
		const str = name || "";
		const next = game.createEvent("changeMoon");
		next.name = str;
		next.setContent(async function (event, trigger, player) {
			if (!event.name || event.name === "") {
				const moons = ["shi_moon", "xin_moon", "man_moon", "can_moon", "yingtu_moon", "kuitu_moon"];
				const index = Math.floor(Math.random() * 6); //随机出现编号为1~6的月相
				event.name = moons[index];
			}
			event.moonskill = event.name + "_skill"; //月相技能命名格式为“月相名称”+"_skill"
			game.addVideo("changeMoon", event.name);
			let parsedPath = "extension/五花米线/skin/";
			parsedPath += event.name + ".png";
			game.pause();
			await game.broadcastAll(
				(formattedPath, name, skill) => {
					const node = ui.create.div(".background.upper.moon");
					node.setBackgroundImage(formattedPath);
					node.style.backgroundSize = "cover";
					node.style.backgroundRepeat = "no-repeat";
					node.style.backgroundPosition = "center";
					node.destroy = () => {
						if (node.skill) {
							game.removeGlobalSkill(node.skill);
							if (node.system) {
								node.system.remove();
							}
						}
						node.classList.add("hidden");
						setTimeout(() => node.remove(), 3000);
						if (ui.moon == node) {
							ui.moon = null;
						}
					};
					if (ui.moon) {
						document.body.insertBefore(node, ui.moon);
						ui.moon.destroy();
					} else {
						node.classList.add("hidden");
						document.body.insertBefore(node, ui.window);
						ui.refresh(node);
						node.classList.remove("hidden");
					}
					ui.moon = node;
					if (!name) {
						return;
					}
					node.name = name;
					node.skill = skill;
					lib.setPopped(
						(node.system = ui.create.system(lib.translate[skill], null, true, true)),
						() => {
							const uiIntro = ui.create.dialog("hidden");
							uiIntro._place_text = uiIntro.add(ui.create.div(".text", lib.translate[`${skill}_info`]));
							uiIntro.add(ui.create.div(".placeholder.slim"));
							return uiIntro;
						},
						200
					);
					_status._moonPhase = name;
				},
				parsedPath,
				event.name,
				event.moonskill
			);
			game.resume();
			await game.addGlobalSkill(event.moonskill);
		});
	}),
		//每轮开始时，随机抽取一个本轮月相
		(lib.skill._changeMoon = {
			trigger: {
				player: "roundStart",
			},
			charlotte: true,
			forced: true,
			locked: true,
			filter(event, player) {
				if (!lib.config.extension_五花米线_ql_moonPhase) return false;
				return true;
			},
			async content(event, trigger, player) {
				await game.changeMoon();
			},
		}));
	//月相概率判定
	lib.element.player.ql_moonJudge = async function (request, log) {
		let evt = _status.event.getParent();
		var next = game.createEvent("ql_moonJudge");
		if (evt.skill) next.skill = evt.skill;
		next.player = this;
		next.request = request;
		next.setContent("ql_moonJudge");
		return next; //返回判定结果（是否成功）
	};
	lib.element.content.ql_moonJudge = [
		async (event, trigger, player) => {
			if (!event.request || typeof event.request != "number") {
				event.request = 50; //初始化概率为50
			}
			if (!event.extra || typeof event.extra != "number") {
				event.extra = 0; //初始化额外概率为0
			}
			if (!event.number || typeof event.number != "number") {
				event.number = 0; //初始化判定点数为0（尚未判定）
			}
			event.bool = false;
			await event.trigger("ql_moonJudge_Begin");
			if (event.fixedResult) {
				event.result = { cancelled: true, bool: event.fixedResult <= event.request };
				event.finish();
				return;
			}
		},
		async (event, trigger, player) => {
			const resultx = Math.floor(Math.random() * 100) + 1; //投掷点数为1~100之间的随机整数
			event.number += resultx;
			await event.trigger("ql_moonJudge");
			event.number += event.extra; //最终判定点数
		},
		async (event, trigger, player) => {
			if (event.request) event.bool = event.number <= event.request; //判定结果：小于等于概率则成功
			await event.trigger("ql_moonJudge_End");
			event.result = { cancelled: false, bool: event.bool };
		},
	];
	//致知，焕彰，守卫功能创建
	Object.assign(game, {
		/*openConnect() {
			return lib.config[`extension_五花米线_ql_connect`] === true;
		},*/
		openZhizhi() {
			return lib.config[`extension_五花米线_ql_zhizhi`] === true;
		},
		openHuanzhang() {
			return lib.config[`extension_五花米线_ql_huanzhang`] === true;
		},
		openGuard() {
			return lib.config[`extension_五花米线_ql_guard`] === true;
		},
		openDoor() {
			return lib.config[`extension_五花米线_ql_Door`] === true;
		},
		connectSelect() {
			return lib.config[`extension_五花米线_ql_connectSelect`];
		},
	});
	//职业相关
	//统一管理职业
	lib.ql_careerMap = new Map([
		["suwei", "宿卫"],
		["qingrui", "轻锐"],
		["yuanji", "远击"],
		["goushu", "构术"],
		["zhanlue", "战略"]
	]);
	//获取职业
	lib.element.Player.prototype.ql_getCareer = function (translate, sub) {
		const career = get.character(sub ? this.name2 : this.name)?.career;
		if (!career || !lib.ql_careerMap.has(career)) {
			return null;
		}
		return translate ? lib.ql_careerMap.get(career) : career;
	}
	//五花米线自定义召唤事件
	lib.element.Player.prototype.ql_addPlayer = function (target, character, character2, isNext, config = {}) {
		const next = game.createEvent("addPlayer");
		next.player = this;
		next.target = target;
		next.rawPairs = [character, character2];
		next.isNext = isNext;
		config.source ??= this;
		config.sourceSkill ??= get.sourceSkillFor(get.event().name);
		config.dieRemove ??= true;
		config.startCards ??= 4;
		config.noCheckResult ??= false;
		for (const i in config) {
			next[i] = config[i];
		}
		next.setContent("ql_addPlayer");
		return next;
	}
	lib.element.content.ql_addPlayer = async function(event, trigger, player) {
		const result = {};
		event.result = result;
		const { source, sourceSkill, target, rawPairs, isNext, animate, isControl, dieRemove, startCards, identity, noCheckResult, callback } = event;
		const newPlayer = await game.addPlayerOL(target, ...rawPairs, isNext, { source, animate });
		result.target = newPlayer;

		if (isControl) {
			game.addGlobalSkill("autoswap");
			if (get.itemtype(isControl) == "player") {
				newPlayer._trueMe = isControl;
			} else {
				newPlayer._trueMe = source || player;
			}
		}
		if (dieRemove) {
			newPlayer.addSkill("ql_dieRemove");
		}
		const cards = get.cards(startCards, true);
		newPlayer.directgain(cards);
		newPlayer._start_cards = cards;
		game.broadcastAll((player, target, source, sourceSkill, identity, noCheckResult) => {
			target._sourceSkill = sourceSkill;
			if (!identity) {
				identity = (target.identity = (identity => {
					switch (identity) {
						case "zhu":
						case "mingzhong":
							return "zhong";
						case "zhu_false":
							return "zhong_false";
						case "bZhu":
							return "bZhong";
						case "rZhu":
							return "rZhong";
						case "nei":
							return "ql_fellow";
						default:
							return identity || "ql_fellow";
					}
				})(source.identity));
			} else {
				target.identity = identity;
			}
			if (!lib.translate[identity]) {
				lib.translate[identity] = "从";
			}
			target.setIdentity();
			if (typeof source.ai?.shown === "number" && target.ai) {
				target.ai.shown = source.ai.shown;
			}
			if (typeof source.side == "boolean") {
				target.side = source.side;
				/*target.node.identity.firstChild.innerHTML = player.node.identity.firstChild.innerHTML;*/
				target.node.identity.dataset.color = source.node.identity.dataset.color;
			}
			if (noCheckResult) {
				target._noCheckResult = true;
			}
			if (_status.ql_addPlayer) {
				return;
			}
			_status.ql_addPlayer = true;
			//检测游戏胜负
			if (typeof game.checkResult === "function") {
				const origin_checkResult = game.checkResult;
				game.checkResult = function () {
					const player = game.me._trueMe || game.me;
					if (game.players.every(i => i["_source"] == player || i == player)) {
						game.over(true);
					} else if (get.mode() == "single") {
						if (!game.players.some(i => (i["_source"] == player && !i._noCheckResult) || i == player)) {
							game.over(false);
						}
						return;
					}
					return origin_checkResult.apply(this, arguments);
				};
			}
			if (typeof game.checkOnlineResult === "function") {
				const origin_checkOnlineResult = game.checkOnlineResult;
				game.checkOnlineResult = function (player) {
					if (player._noCheckResult) {
						return false;
					}
					if (game.players.every(i => i["_source"] == player || i == player)) {
						game.over(true);
					} else if (get.mode() == "single") {
						return false;
					}
					return origin_checkOnlineResult.apply(this, arguments);
				};
			}
			//敌友判定
			//实际上只是友方，敌方不用写
			if (typeof lib.element.player.getFriends === "function") {
				const origin_getFriends = lib.element.player.getFriends;
				const getFriends = function (func, includeDie) {
					const player = this;
					return [...origin_getFriends.apply(this, arguments), ...game[includeDie ? "filterPlayer2" : "filterPlayer"](target => (target["_source"] || target) === (player["_source"] || player))]
						.filter(i => i !== player || func === true)
						.unique()
						.sortBySeat(player);
				};
				lib.element.player.getFriends = getFriends;
				[...game.players, ...game.dead].forEach(i => (i.getFriends = getFriends));
			}
			if (typeof lib.element.player.isFriendOf === "function") {
				const origin_isFriendOf = lib.element.player.isFriendOf;
				const isFriendOf = function (player) {
					if ((this["_source"] || this) === (player["_source"] || player)) {
						return true;
					}
					return origin_isFriendOf.apply(this, arguments);
				};
				lib.element.player.isFriendOf = isFriendOf;
				[...game.players, ...game.dead].forEach(i => (i.isFriendOf = isFriendOf));
			}
			if (typeof lib.element.player.getEnemies === "function") {
				const origin_getEnemies = lib.element.player.getEnemies;
				const getEnemies = function (func, includeDie) {
					if (this["_source"]) {
						return this["_source"].getEnemies(func, includeDie);
					} else {
						const player = this;
						return [
							...origin_getEnemies.apply(this, arguments),
							...game[includeDie ? "filterPlayer2" : "filterPlayer"](target => {
								return origin_getEnemies.apply(this, arguments).includes(target["_source"] || target);
							}),
						]
							.filter(i => player != (i["_source"] || i))
							.unique()
							.sortBySeat(player);
					}
				};
				lib.element.player.getEnemies = getEnemies;
				[...game.players, ...game.dead].forEach(i => (i.getEnemies = getEnemies));
			}
		}, player, newPlayer, source, sourceSkill, identity, noCheckResult);
		if (callback) {
			await callback(event, newPlayer);
		}
	};
	//移除角色
	lib.element.Player.prototype.ql_removePlayer = function(target, config = {}) {
		const next = game.createEvent("removePlayer");
		next.player = this;
		next.forceDie = true;
		next.forceOut = true;
		next.target = target || this;
		config.source ??= this;
		for (const i in config) {
			next[i] = config[i];
		}
		next.setContent("ql_removePlayer");
		return next;
	}
	lib.element.content.ql_removePlayer = async function(event, trigger, player) {
		const { target, source, animate, callback } = event;
		await game.removePlayerOL(target, { animate });
		if (callback) {
			await callback(event, newPlayer);
		}
	}
	lib.element.Player.prototype.ql_chooseMultiPlayerCard = function (config) {
        const next = game.createEvent('ql_chooseMultiPlayerCard');
        next.player = this;
        
        // 默认值
        next.players = game.players.slice(0);
        next.position = 'h';
        next.visible = false;
        next.prompt = '选择任意名角色的牌';
        next.filterCard = lib.filter.all;
        next.filterOk = null;
        next.force = false;
        next.ai = null;
        next.selectCardPerOwner = undefined;
        next.selectCard = undefined;
        
        // 如果传了 config 对象，预先填充
        if (config) {
            if (config.players !== undefined) {
                next.players = Array.isArray(config.players) ? config.players.slice(0) : [config.players];
            }
            if (config.position) next.position = config.position;
            if (config.visible === 'visible') next.visible = true;
            if (config.prompt) next.prompt = config.prompt;
            if (config.filterCard) next.filterCard = config.filterCard;
            if (config.filterOk) next.filterOk = config.filterOk;
            if (config.force) next.force = config.force;
            if (config.ai) next.ai = config.ai;
            if (config.selectCardPerOwner !== undefined) {
                next.selectCardPerOwner = config.selectCardPerOwner;
                next.selectCard = null;
            } else if (config.selectCard !== undefined) {
                next.selectCard = config.selectCard;
            }
        }
        
        next.setContent(lib.element.content.ql_chooseMultiPlayerCard);
        return next;
    };
    //选择任意名角色的牌
    lib.element.content.ql_chooseMultiPlayerCard = async function (event, trigger, player) {
        // 从事件本身读取所有配置（支持 .set() 覆盖）
        let players = event.players;
        if (!players || (Array.isArray(players) && players.length === 0)) {
            console.error('chooseMultiPlayerCard: players 未设置或为空');
            event.result = { bool: false };
            return;
        }
        players = Array.isArray(players) ? players : [players];
        const positions = event.position || 'h';
        const visible = event.visible;
        const prompt = event.prompt || '选择牌';
        const filterCard = event.filterCard || lib.filter.all;
        const force = event.force || false;
        const ai = event.ai || null;
        const perOwnerCfg = event.selectCardPerOwner;
        const totalCfg = event.selectCard;
    
        const getMaxPerOwner = (owner) => {
            if (perOwnerCfg === null || perOwnerCfg === undefined) return Infinity;
            if (typeof perOwnerCfg === 'function') return perOwnerCfg(owner);
            if (Array.isArray(perOwnerCfg)) return perOwnerCfg[1];
            return perOwnerCfg;
        };
        const getMinPerOwner = (owner) => {
            if (perOwnerCfg === null || perOwnerCfg === undefined) return 0;
            if (typeof perOwnerCfg === 'function') return 0;
            if (Array.isArray(perOwnerCfg)) return perOwnerCfg[0];
            return perOwnerCfg;
        };
    
        // 收集所有符合条件的牌
        const cardsWithOwner = [];
        for (const target of players) {
            for (const pos of positions) {
                const cards = target.getCards(pos, filterCard);
                for (const card of cards) {
                    cardsWithOwner.push({ card, owner: target, pos });
                }
            }
        }
        if (cardsWithOwner.length === 0) {
            event.result = { bool: false, cards: [], owners: [], targets: players };
            return;
        }
    
        // 分组
        const ownerMap = new Map();
        for (const item of cardsWithOwner) {
            if (!ownerMap.has(item.owner)) ownerMap.set(item.owner, []);
            ownerMap.get(item.owner).push({ card: item.card, pos: item.pos });
        }
        const ownerOrder = [...ownerMap.keys()];
    
        // 自动全选（牌数 < 最低要求）
        const autoCards = [], autoOwners = [];
        const autoOwnerIds = new Set();
        for (const owner of ownerOrder) {
            const items = ownerMap.get(owner);
            const cards = items.map(i => i.card);
            const min = getMinPerOwner(owner);
            if (cards.length > 0 && cards.length < min) {
                for (const card of cards) {
                    autoCards.push(card);
                    autoOwners.push(owner);
                }
                autoOwnerIds.add(owner.playerid);
            }
        }
    
        // 移除自动选过的
        for (let i = cardsWithOwner.length - 1; i >= 0; i--) {
            if (autoOwnerIds.has(cardsWithOwner[i].owner.playerid)) cardsWithOwner.splice(i, 1);
        }
        for (const id of autoOwnerIds) {
            const o = ownerOrder.find(x => x.playerid === id);
            if (o) ownerMap.delete(o);
        }
        const remainOwners = ownerOrder.filter(o => !autoOwnerIds.has(o.playerid));
    
        // 无剩余牌 → 直接返回
        if (cardsWithOwner.length === 0) {
            event.result = { bool: true, cards: autoCards, owners: autoOwners, targets: players };
            return;
        }
    
        // 计算选择范围
        const autoCnt = autoCards.length;
        let selectBtn;
        if (totalCfg) {
            const min = Math.max(0, totalCfg[0] - autoCnt);
            const max = Math.max(0, totalCfg[1] - autoCnt);
            selectBtn = [min, max];
        } else {
            let sumMin = 0, sumMax = 0;
            for (const o of remainOwners) {
                sumMin += getMinPerOwner(o);
                sumMax += Math.min(getMaxPerOwner(o), ownerMap.get(o).length);
            }
            selectBtn = [sumMin, sumMax];
        }
    
        // 构建对话框
        //（暂时分开吧，如果框太高不方便再改成放一起）
        const dialog = ui.create.dialog(prompt);
        for (const owner of remainOwners) {
            const items = ownerMap.get(owner);
            // 手牌
            const hCards = items.filter(i => i.pos === 'h').map(i => i.card);
            if (hCards.length) {
                dialog.add(`<div class="text center">${get.translation(owner)} 手牌</div>`);
                if (visible || owner == game.me) dialog.add(hCards);
                else dialog.add([hCards, 'blank']);
            }
            // 装备
            const eCards = items.filter(i => i.pos === 'e').map(i => i.card);
            if (eCards.length) {
                dialog.add(`<div class="text center">${get.translation(owner)} 装备</div>`);
                dialog.add(eCards); // 强制明置
            }
            // 判定
            const jCards = items.filter(i => i.pos === 'j').map(i => i.card);
            if (jCards.length) {
                dialog.add(`<div class="text center">${get.translation(owner)} 判定</div>`);
                dialog.add(jCards); // 强制明置
            }
        }
        
        // 计数器
        const ownerSelectedCount = new Map();
        const updateCount = () => {
            ownerSelectedCount.clear();
            for (const btn of ui.selected.buttons) {
                const link = btn.link;
                const item = cardsWithOwner.find(i => i.card === link);
                if (item) {
                    ownerSelectedCount.set(item.owner, (ownerSelectedCount.get(item.owner) || 0) + 1);
                }
            }
        };
    
        // 按钮过滤
        const filterButton = (button) => {
            const card = button.link;
            const item = cardsWithOwner.find(i => i.card === card);
            if (!item) return false;
            const cur = ownerSelectedCount.get(item.owner) || 0;
            if (perOwnerCfg !== undefined && cur >= getMaxPerOwner(item.owner)) return false;
            if (selectBtn[1] !== Infinity && ui.selected.buttons.length >= selectBtn[1]) return false;
            return true;
        };
    
        // 确认条件
        const filterOk = () => {
            if (perOwnerCfg !== undefined) {
                for (const o of remainOwners) {
                    if ((ownerSelectedCount.get(o) || 0) < getMinPerOwner(o)) return false;
                }
            }
            if (ui.selected.buttons.length < selectBtn[0]) return false;
            if (event.filterOk && !event.filterOk()) return false;
            return true;
        };
    
        // 选牌
        const chooseResult = await player.chooseButton(selectBtn, force, dialog)
            .set('filterButton', filterButton)
            .set('filterOk', filterOk)
            .set('ai', ai)
            .set('custom', {
                add: { button: updateCount },
                remove: { button: updateCount },
            })
            .forResult();
    
        // 合并结果
        if (chooseResult.bool && chooseResult.links) {
            const finalCards = [...autoCards];
            const finalOwners = [...autoOwners];
            for (const card of chooseResult.links) {
                const item = cardsWithOwner.find(i => i.card === card);
                if (item) {
                    finalCards.push(card);
                    finalOwners.push(item.owner);
                }
            }
            event.result = { bool: true, cards: finalCards, owners: finalOwners, targets: players };
        } else if (autoCards.length > 0 && (!force || selectBtn[0] === 0)) {
            event.result = { bool: true, cards: autoCards, owners: autoOwners, targets: players };
        } else {
            event.result = { bool: false };
        }
    };
    //可重复选择角色
    lib.element.Player.prototype.ql_chooseMultiTarget = function (config) {
        const next = game.createEvent('ql_chooseMultiTarget');
        next.player = this;
    
        // 默认值
        next.filterTarget = lib.filter.all;
        next.prompt = '请选择角色';
        next.ai = null;
        next.totalCount = 1;          // 内部会转为 [min, max] 数组
        next.maxNum = undefined;      // 未设置时默认为总次数的最大值
        next.filterOk = () => true;
        next.force = false;
    
        // 如果传入了 config 对象，则用其值覆盖默认值
        if (config) {
            if (config.filterTarget !== undefined) next.filterTarget = config.filterTarget;
            if (config.prompt !== undefined) next.prompt = config.prompt;
            if (config.ai !== undefined) next.ai = config.ai;
            if (config.totalCount !== undefined) next.totalCount = config.totalCount;
            if (config.maxNum !== undefined) next.maxNum = config.maxNum;
            if (config.filterOk !== undefined) next.filterOk = config.filterOk;
            if (config.force !== undefined) next.force = config.force;
        }

        next.setContent(lib.element.content.ql_chooseMultiTarget);
		next._args = [...arguments];
        return next;
    };
    
    // 对应的 content 函数
    lib.element.content.ql_chooseMultiTarget = async function (event, trigger, player) {
        const filter = event.filterTarget || lib.filter.all;
        const promptText = event.prompt || '请选择角色';
        const aiFunc = event.ai || null;
        let total = event.totalCount;
        if (total === undefined) total = 1;
        const range = typeof total === 'number' ? [total, total] : (get.itemtype(total) === 'select' ? total : [1, 1]);
        const perMax = event.maxNum || range[1];
        const okCheck = event.filterOk || (() => true);
        const isForced = event.force || false;
    
		const allTargets = game.players.concat(game.dead);
        const selectableTargets = allTargets.filter(t => filter(null, player, t));
        if (!selectableTargets.length) {
            event.result = { bool: false };
            game.resume();
            return;
        }

		const targetMap = new Map();
        let currentTotal = 0;
        const min = range[0];
        const max = range[1];

        if (range[0] <= 0) {
            event.result = { bool: false };
            game.resume();
            return;
        }
		
		if (event.isMine()) {
			const dialog = ui.create.dialog(promptText, 'hidden');
			dialog.forcebutton = true;
			dialog.classList.add('noupdate');
			dialog.open();
			event.dialog = dialog;
			event._selectableTargets = selectableTargets;
			event._targetMap = targetMap;
			event._currentTotal = 0;
			event._min = min;
			event._max = max;
			event._perMax = perMax;
			event._okCheck = okCheck;
			event._isForced = isForced;
		
			const hint = ui.create.div('.text.center', '');
			dialog.content.appendChild(hint);
			event._hint = hint;
		
			selectableTargets.forEach(t => t.classList.add('selectable'));
		
			ui.create.confirm(isForced ? 'o' : 'oc');
			const confirmBtn = ui.confirm;
		
			const updateUI = () => {
				const remain = max - currentTotal;
				hint.innerHTML = `共需选择 ${min}~${max} 次（每名角色最多 ${perMax} 次）<br>已选 ${currentTotal} 次，还可选 ${remain} 次`;
				const canConfirm = currentTotal >= min && okCheck(event);
				if (canConfirm) {
					confirmBtn.classList.remove('disabled');
				} else {
					confirmBtn.classList.add('disabled');
				}
			};
		
			const cleanup = () => {
				selectableTargets.forEach(t => t.classList.remove('selectable'));
				selectableTargets.forEach(t => t.unprompt());
				if (event.dialog) event.dialog.close();
				if (event.controls) event.controls.forEach(i => i.close());
				game.uncheck();
				game.stopCountChoose();
			};
		
			const finish = (bool) => {
				if (bool) {
					const targets = [];
					targetMap.forEach((count, t) => {
						for (let i = 0; i < count; i++) targets.push(t);
					});
					event.result = { bool: true, targets, map: new Map(targetMap) };
				} else {
					event.result = { bool: false };
				}
				cleanup();
				game.resume();
			};
		
			const clearControl = ui.create.control([
				link => {
					targetMap.clear();
					currentTotal = 0;
					selectableTargets.forEach(t => t.unprompt());
					updateUI();
				},
			].concat(['清除选择', 'stayleft']));
			event.controls = [clearControl];
		
			updateUI();
		
			// 重写目标点击：支持重复选择
			event.custom = event.custom || { add: {}, replace: {} };
			event.custom.replace.target = function (target, e) {
				if (!selectableTargets.includes(target)) return;
				const cur = targetMap.get(target) || 0;
				if (cur >= perMax) return;
				if (currentTotal >= max) return;
		
				targetMap.set(target, cur + 1);
				currentTotal++;
				target.unprompt();
				target.prompt("×" + (cur + 1), 'orange');
				updateUI();
			};
		
			// 覆盖原生确认/取消按钮的行为
			event.custom.replace.confirm = function(bool) {
				if (bool) {
					if (currentTotal < min || !okCheck(event)) return;
					finish(true);
				} else {
					if (!isForced) finish(false);
				}
			};
		
			game.countChoose();
			event.choosing = true;
			await game.pause();
		} else if (event.isOnline()) {
			event.result = await event.sendAsync();
		} else {
			//自己写ai逻辑，找点东西抄
            event.result = 'ai';
		}
		event.resume();
		event.choosing = false;
		if (event.dialog) {
			event.dialog.close();
		}
    };
	// 假设你的扩展配置是 lib.config.extension_五花米线
	// 那么 config 就是那个对象，你可以用 config.enable 判断
	if (config && config.enable) {
		//导入武将包
		let result = await import(`../character_qlwh/index.js`).catch(e => alert(`在导入武将包“五花米线”时出现错误:\n${e.stack}`));
		let characterPack = result.characterPack;
		if (characterPack) {
			game.import("character", () => characterPack);
		}
		let abc = function () {
			window.whmx(lib, game, ui, get, ai, _status);
		};
		let path = lib.assetURL + "extension/" + "五花米线" + "/";
		let whmx = {};
		//武将
		if (!whmx.character) whmx.character = [];
		//卡牌
		if (!whmx.card) whmx.card = [];
		//自定义函数
		//导入自定义函数，覆盖本体函数
		if (!whmx.function) whmx.function = [];
		whmx.function.add("trigger");
		lib.init.css(path, 'extension');
		//循环导入
		for (let id in whmx) {
			let list = whmx[id];
			if (list && Array.isArray(list)) {
				for (let idx of list) {
					if (typeof idx === "string") lib.init.js(path + id, idx, abc);
				};
			};
		};

		// 注册武将包
		/*if (!lib.config.all.characters.includes("qlwh")) {
			lib.config.all.characters.push("qlwh");
		}*/
		if (!lib.config.characters.includes("qlwh")) {
			lib.config.characters.push("qlwh");
		}
		//修饰扩展名
		lib.translate["qlwh_character_config"] = "<span style='color:#FF00FF;font-weight:bold'>五花米线</span>";
		lib.translate["mfyy_character_config"] = "<span style='color:#5C6D7E;font-weight:bold'>墨风雅韵</span>";

		//导入卡牌包
		/*game.import('card', (lib, game, ui, get, ai, _status) => {
			var qlwh_card = {
				name: "qlwh_card",
				connect: true,
				//加入卡牌
				card: {
					
				},
				//卡牌的技能
				skill: {

				},
				//卡牌翻译
				translate: {
					qlwh_card:'五花米线',
					
				},
				//卡牌加入牌堆的信息
				list: [
					["diamond", 12, "qlwh_fangtian"],
				]
			};
			for (var cardName in qlwh_card.card) {
			  var card = qlwh_card.card[cardName];
			  //预留的素材接口（）
			  if (card.fullskin) {
				card.image = `ext:五花米线/image/card/qlwh/${cardName}.png`;
			  }
			  if (card.audio === true) {
				card.audio = `ext:${extname}`;
			  }
			}
			return qlwh_card;
		});*/
	}
}


/* ==================== 秋礼【五花米线】绝对保护 + 无视技能的强制死亡 ==================== */
/* 说明：本段只在本扩展内生效，不改本体文件。
   保护对象是持有 ql_whmx 的角色：
   1. 不会死亡（拦截 die / game.diex / game.dead 写入，并把从存活列表移除的状态自愈回来）
   2. 不会失去技能（拦截 removeSkill(含 true)、removeSkills/changeSkills，以及直接改 skills 数组）
   3. 联机时死亡的数组与界面状态通过 game.broadcastAll 同步到所有客户端 */

const qlWhmxGuards = new Set();
let qlWhmxTicker = null;

function qlWhmxIsOwner(player) {
	if (!player) {
		return false;
	}
	try {
		if (player.name1 == "qiuli" || player.name2 == "qiuli") {
			return true;
		}
		//没有 name1/name2 的早期对象才退回看 name，避免换将后旧名字残留误判
		if (!player.name1 && !player.name2 && player.name == "qiuli") {
			return true;
		}
	} catch (e) {}
	try {
		if (Array.isArray(player.skills) && player.skills.indexOf("ql_whmx") >= 0) {
			return true;
		}
	} catch (e) {}
	return false;
}

//轻量安装：只打标记、锁技能，不碰血量和数组（玩家还没进入对局时也能安全调用）
function qlWhmxInstall(player) {
	if (!player || player._qlWhmxUndying) {
		return player;
	}
	player._qlWhmxUndying = true;
	player._qlWhmxSeat = Array.isArray(game.players) ? game.players.indexOf(player) : -1;
	player._qlWhmxName = player.name1 || player.name;
	qlWhmxGuards.add(player);
	qlWhmxGuardSkills(player);
	return player;
}

function qlWhmxIsGuard(player) {
	if (!player) {
		return false;
	}
	if (player._qlWhmxUndying) {
		return true;
	}
	//保护标记还没装上的更早时机（对手可能抢在 enterGame 之前动手）：按角色身份直接认
	if (qlWhmxIsOwner(player)) {
		qlWhmxInstall(player);
		return true;
	}
	return false;
}

//修复循环的 next/previous 指针（被强行移出存活列表时会断链）
function qlWhmxFixLinks(player) {
	try {
		if (!Array.isArray(game.players) || game.players.length < 2) {
			return;
		}
		const index = game.players.indexOf(player);
		if (index < 0) {
			return;
		}
		player.previous = game.players[(index + game.players.length - 1) % game.players.length];
		player.next = game.players[(index + 1) % game.players.length];
		player.previous.next = player;
		player.next.previous = player;
	} catch (e) {}
}

//把技能数组锁住：已有技能不能被删除、覆盖，只能新增
function qlWhmxGuardSkills(player) {
	if (player._qlWhmxSkillsGuard) {
		return;
	}
	const real = player.skills;
	if (!Array.isArray(real)) {
		return;
	}
	player._qlWhmxSkills = real.slice();
	if (qlWhmxIsOwner(player) && player._qlWhmxSkills.indexOf("ql_whmx") < 0) {
		player._qlWhmxSkills.push("ql_whmx");
	}
	player._qlWhmxRealSkills = real;
	const proxy = new Proxy(real, {
		set(target, property, value) {
			if (property === "length") {
				if (typeof value === "number" && value < target.length) {
					return true;
				}
				target.length = value;
				return true;
			}
			if (typeof property === "string" && /^[0-9]+$/.test(property)) {
				const index = parseInt(property);
				if (index < target.length) {
					return true;
				}
			}
			target[property] = value;
			return true;
		},
		deleteProperty(target, property) {
			if (typeof property === "string" && /^[0-9]+$/.test(property)) {
				return true;
			}
			return delete target[property];
		},
	});
	Object.defineProperty(player, "skills", {
		configurable: true,
		enumerable: true,
		get() {
			return proxy;
		},
		set(value) {
			if (!Array.isArray(value)) {
				return;
			}
			for (const skill of player._qlWhmxSkills || []) {
				if (!value.includes(skill)) {
					value.push(skill);
				}
			}
			real.length = 0;
			for (const skill of value) {
				real.push(skill);
			}
			player._qlWhmxSkills = real.slice();
		},
	});
	player._qlWhmxSkillsGuard = true;
}

//这个人是否真的属于当前这一局（避免把还没进场/已换下的旧对象插进存活列表）
function qlWhmxInGame(player) {
	if (!player || !Array.isArray(game.players)) {
		return false;
	}
	if (game.players.indexOf(player) >= 0) {
		return true;
	}
	try {
		if (player.playerid !== undefined && lib.playerOL && lib.playerOL[player.playerid] === player) {
			return true;
		}
	} catch (e) {}
	return false;
}

//被判定死亡时的求生处理：恢复血量、去掉死亡标记、回到存活列表
function qlWhmxKeepAlive(player) {
	if (!player) {
		return;
	}
	player._qlWhmxUndying = true;
	qlWhmxGuards.add(player);
	try {
		qlWhmxRemoveClass(player, "dead");
		qlWhmxRemoveClass(player, "turnedover");
		qlWhmxRemoveClass(player, "out");
		if (player.node) {
			if (player.node.hp) {
				player.node.hp.show();
			}
			if (player.node.count) {
				player.node.count.show();
			}
			if (player.node.equips) {
				player.node.equips.show();
			}
		}
	} catch (e) {}
	if (typeof player.hp == "number" && player.hp <= 0) {
		game.broadcastAll(function (target) {
			target.hp = 1;
			if (target.node && target.node.hp) {
				target.node.hp.show();
			}
			if (typeof target.update == "function") {
				target.update();
			}
		}, player);
	}
	try {
		if (_status.dying && typeof _status.dying.remove == "function") {
			_status.dying.remove(player);
		}
	} catch (e) {}
	if (game.players && game.players.indexOf(player) < 0 && qlWhmxInGame(player)) {
		const seat = typeof player._qlWhmxSeat == "number" && player._qlWhmxSeat >= 0 ? player._qlWhmxSeat : game.players.length;
		game.players.splice(Math.min(seat, game.players.length), 0, player);
	}
	try {
		if (game.dead && game.dead.indexOf(player) >= 0) {
			game.dead.splice(game.dead.indexOf(player), 1);
		}
	} catch (e) {}
	qlWhmxFixLinks(player);
}

//给被拦截的 die / dying 返回一个可链式、可 await 的空事件
//（不能直接返回 this，否则调用方接着 .set(...) 会报错）
function qlWhmxSilentEvent(player) {
	const event = {
		player: player,
		noDie: true,
		set() {
			return event;
		},
		setContent() {
			return event;
		},
		finish() {
			return event;
		},
		forResult() {
			return Promise.resolve({ bool: false, targets: [] });
		},
		traverseContent() {},
		then(resolve, reject) {
			try {
				if (typeof resolve == "function") {
					resolve({ player: player, noDie: true });
				}
			} catch (e) {
				if (typeof reject == "function") {
					reject(e);
				}
			}
		},
	};
	return event;
}

/* ---- 对抗“假装无敌”类扩展：它们会给玩家实例装 className / classList 代理，
   让 classList.contains("dead") 永远为假，并把死者从 game.dead 拉回存活列表。
   这里统一改用真实 classList，并用玩家自身标记决定生死，避免被代理骗过。 ---- */

//取原生 classList，绕过实例上的 getter 代理
function qlWhmxRawClassList(player) {
	if (!player) {
		return null;
	}
	try {
		if (typeof Element != "undefined" && Element.prototype) {
			const descriptor = Object.getOwnPropertyDescriptor(Element.prototype, "classList");
			if (descriptor && typeof descriptor.get == "function") {
				const list = descriptor.get.call(player);
				if (list) {
					return list;
				}
			}
		}
	} catch (e) {}
	try {
		return player.classList || null;
	} catch (e) {
		return null;
	}
}

function qlWhmxHasClass(player, name) {
	try {
		const list = qlWhmxRawClassList(player);
		return !!(list && list.contains(name));
	} catch (e) {
		return false;
	}
}

function qlWhmxAddClass(player, name) {
	try {
		const list = qlWhmxRawClassList(player);
		if (list && !list.contains(name)) {
			list.add(name);
		}
	} catch (e) {}
}

function qlWhmxRemoveClass(player, name) {
	try {
		const list = qlWhmxRawClassList(player);
		if (list && list.contains(name)) {
			list.remove(name);
		}
	} catch (e) {}
}

//能删就删掉别人装在实例上的假死壳；删不掉则靠下面的状态判定兜底
function qlWhmxStripOwnWrappers(player) {
	if (!player) {
		return;
	}
	for (const key of ["die", "dying", "isDying", "isAlive", "isDead"]) {
		try {
			const descriptor = Object.getOwnPropertyDescriptor(player, key);
			if (descriptor && descriptor.configurable) {
				delete player[key];
			}
		} catch (e) {}
	}
}

//生死判定层：保护对象恒活，被秋礼处决者恒死，其余走本体逻辑
function qlWhmxPatchPlayerState() {
	try {
		const proto = lib.element.Player.prototype;
		if (!proto || proto._qlWhmxStatePatched) {
			return;
		}
		const originIsAlive = proto.isAlive;
		const originIsDead = proto.isDead;
		const originIsDying = proto.isDying;
		if (typeof originIsAlive == "function") {
			proto.isAlive = function () {
				if (this._qlWhmxUndying) {
					return true;
				}
				if (this._qlWhmxSlain) {
					return false;
				}
				return originIsAlive.apply(this, arguments);
			};
		}
		if (typeof originIsDead == "function") {
			proto.isDead = function () {
				if (this._qlWhmxUndying) {
					return false;
				}
				if (this._qlWhmxSlain) {
					return true;
				}
				return originIsDead.apply(this, arguments);
			};
		}
		if (typeof originIsDying == "function") {
			proto.isDying = function () {
				if (this._qlWhmxUndying) {
					return false;
				}
				return originIsDying.apply(this, arguments);
			};
		}
		const originIsOut = proto.isOut;
		if (typeof originIsOut == "function") {
			proto.isOut = function () {
				if (this._qlWhmxUndying) {
					return false;
				}
				return originIsOut.apply(this, arguments);
			};
		}
		proto._qlWhmxStatePatched = true;
	} catch (e) {}
}

//被秋礼处决的人：永久标记，防止对方用“复活/捞人”逻辑把人拉回存活列表
const qlWhmxSlains = new Set();

function qlWhmxIsSlain(player) {
	return !!(player && player._qlWhmxSlain);
}

function qlWhmxMarkSlain(player) {
	if (!player) {
		return;
	}
	player._qlWhmxSlain = true;
	player._qlWhmxSlainName = player.name1 || player.name;
	player._qlWhmxSlainAt = Date.now();
	player._qlWhmxSlainRound = typeof game.roundNumber == "number" ? game.roundNumber : null;
	qlWhmxSlains.add(player);
}

function qlWhmxClearSlain(player) {
	if (!player) {
		return;
	}
	try {
		player._qlWhmxSlain = false;
	} catch (e) {}
	try {
		delete player._qlWhmxSlain;
	} catch (e) {}
	qlWhmxSlains.delete(player);
}

//各客户端收到的处决对象补进本地集合（联机时由 broadcastAll 同步标记）
function qlWhmxSyncSlainSet() {
	for (const list of [game.dead, game.players]) {
		if (!Array.isArray(list)) {
			continue;
		}
		for (const player of list) {
			if (player && player._qlWhmxSlain) {
				qlWhmxSlains.add(player);
			}
		}
	}
}

//维持“被处决者不在存活列表、在死亡列表、带死亡标记、血量为 0”
function qlWhmxRefreshSlain(player) {
	const inPlayers = Array.isArray(game.players) && game.players.indexOf(player) >= 0;
	const inDead = Array.isArray(game.dead) && game.dead.indexOf(player) >= 0;
	if (!inPlayers && inDead && qlWhmxHasClass(player, "dead") && typeof player.hp == "number" && player.hp <= 0) {
		return;
	}
	if (typeof game.broadcastAll != "function") {
		return;
	}
	game.broadcastAll(function (target) {
		try {
			const descriptor = typeof Element != "undefined" && Element.prototype ? Object.getOwnPropertyDescriptor(Element.prototype, "classList") : null;
			const list = descriptor && typeof descriptor.get == "function" ? descriptor.get.call(target) : target.classList;
			if (list) {
				if (!list.contains("dead")) {
					list.add("dead");
				}
				if (list.contains("turnedover")) {
					list.remove("turnedover");
				}
				if (list.contains("out")) {
					list.remove("out");
				}
			}
		} catch (e) {}
		try {
			if (typeof target.hp == "number") {
				target.hp = 0;
			}
		} catch (e) {}
		try {
			if (target.node) {
				if (target.node.hp) {
					target.node.hp.hide();
				}
				if (target.node.count) {
					target.node.count.innerHTML = "0";
					target.node.count.hide();
				}
				if (target.node.equips) {
					target.node.equips.hide();
				}
			}
		} catch (e) {}
		try {
			if (Array.isArray(game.players)) {
				let index = game.players.indexOf(target);
				while (index >= 0) {
					Array.prototype.splice.call(game.players, index, 1);
					index = game.players.indexOf(target);
				}
			}
		} catch (e) {}
		try {
			if (Array.isArray(game.dead) && game.dead.indexOf(target) < 0) {
				Array.prototype.push.call(game.dead, target);
			}
		} catch (e) {}
		try {
			if (_status.dying && typeof _status.dying.remove == "function") {
				_status.dying.remove(target);
			}
		} catch (e) {}
		try {
			if (typeof target.update == "function") {
				target.update();
			}
		} catch (e) {}
	}, player);
}

function qlWhmxTickSlains() {
	if (!qlWhmxSlains.size) {
		return;
	}
	const now = Date.now();
	qlWhmxSlains.forEach(function (player) {
		try {
			if (qlWhmxIsGuard(player)) {
				qlWhmxClearSlain(player);
				return;
			}
			const name = player.name1 || player.name;
			//换将或换局后，同一个对象已经不再是刚才被处决的那个角色
			if (player._qlWhmxSlainName && name && name !== player._qlWhmxSlainName) {
				qlWhmxClearSlain(player);
				return;
			}
			if (player._qlWhmxSlainAt && now - player._qlWhmxSlainAt > 30 * 60 * 1000) {
				qlWhmxClearSlain(player);
				return;
			}
			//新一局回合计数从 0/1 重新开始，旧局留下的处决标记不能带进新局
			if (typeof game.roundNumber == "number" && typeof player._qlWhmxSlainRound == "number" && game.roundNumber < player._qlWhmxSlainRound) {
				qlWhmxClearSlain(player);
				return;
			}
			if (lib.playerOL && player.playerid !== undefined) {
				const current = lib.playerOL[player.playerid];
				if (current && current !== player) {
					qlWhmxClearSlain(player);
					return;
				}
			}
			//对方可能清掉自定义属性来解除处决，这里每轮补回
			if (!player._qlWhmxSlain) {
				player._qlWhmxSlain = true;
			}
			qlWhmxRefreshSlain(player);
		} catch (e) {}
	});
}

//拦截死亡入口与夺技入口
function qlWhmxPatch() {
	try {
		const proto = lib.element.Player.prototype;
		if (proto && !proto._qlWhmxPatched) {
			const originDie = proto.die;
			proto.die = function () {
				if (qlWhmxIsGuard(this)) {
					qlWhmxKeepAlive(this);
					return qlWhmxSilentEvent(this);
				}
				return originDie.apply(this, arguments);
			};
			const originDying = proto.dying;
			if (typeof originDying == "function") {
				proto.dying = function () {
					if (qlWhmxIsGuard(this)) {
						qlWhmxKeepAlive(this);
						return qlWhmxSilentEvent(this);
					}
					return originDying.apply(this, arguments);
				};
			}
			const originRemoveSkill = proto.removeSkill;
			proto.removeSkill = function () {
				if (qlWhmxIsGuard(this)) {
					return this;
				}
				return originRemoveSkill.apply(this, arguments);
			};
			proto._qlWhmxPatched = true;
		}
	} catch (e) {}
	qlWhmxPatchPlayerState();
	try {
		if (typeof game.diex == "function" && !game.diex._qlWhmxPatched) {
			const box = qlWhmxBox();
			box.originDiex = game.diex;
			const diex = function (player) {
				const box = game._qlWhmxBox;
				if (!box || typeof box.originDiex != "function") {
					return;
				}
				if (box.isGuard(player)) {
					return;
				}
				return box.originDiex.apply(this, arguments);
			};
			diex._qlWhmxPatched = true;
			game.diex = diex;
		}
	} catch (e) {}
	qlWhmxPatchCheckResult();
	qlWhmxPatchOver();
	qlWhmxPatchStart();
	qlWhmxPatchInit();
}

//胜负判定前先救回保护对象：防止对手“点死”后立刻触发结算
//胜负判定前先救回保护对象：防止对手“点死”后立刻触发结算
function qlWhmxAliveNow(player) {
	if (!player) {
		return false;
	}
	try {
		if (Array.isArray(game.players) && game.players.indexOf(player) < 0) {
			return false;
		}
	} catch (e) {}
	if (qlWhmxHasClass(player, "dead") || qlWhmxHasClass(player, "out")) {
		return false;
	}
	return true;
}

//只认“这一局里”的玩家，避免把换局残留对象算进结算判断
function qlWhmxInCurrentMatch(player) {
	if (!player) {
		return false;
	}
	try {
		if (Array.isArray(game.players) && game.players.indexOf(player) >= 0) {
			return true;
		}
		if (Array.isArray(game.dead) && game.dead.indexOf(player) >= 0) {
			return true;
		}
	} catch (e) {}
	return false;
}

//本局是否真的有秋礼在场（只看存活列表）：没有就完全交还本体，普通对局不受任何影响
function qlWhmxActive() {
	try {
		if (!Array.isArray(game.players)) {
			return false;
		}
		for (const player of game.players) {
			if (!player) {
				continue;
			}
			try {
				if (player.name1 == "qiuli" || player.name2 == "qiuli") {
					return true;
				}
				if (!player.name1 && !player.name2 && player.name == "qiuli") {
					return true;
				}
				if (player._qlWhmxUndying && player._qlWhmxName == "qiuli") {
					return true;
				}
			} catch (e) {}
		}
	} catch (e) {}
	return false;
}

//沙箱/联机会把函数源码抽出来重新执行，闭包里的变量在重跑时会丢，
//所以原件和工具函数一律挂到 game 上，包装函数体里只认 game
function qlWhmxBox() {
	if (!game._qlWhmxBox || typeof game._qlWhmxBox != "object") {
		game._qlWhmxBox = {};
	}
	const box = game._qlWhmxBox;
	box.scanOwners = qlWhmxScanOwners;
	box.keepAlive = qlWhmxKeepAlive;
	box.aliveNow = qlWhmxAliveNow;
	box.inCurrentMatch = qlWhmxInCurrentMatch;
	box.active = qlWhmxActive;
	box.patch = qlWhmxPatch;
	box.patchArrays = qlWhmxPatchArrays;
	box.isGuard = qlWhmxIsGuard;
	box.guards = qlWhmxGuards;
	return box;
}

function qlWhmxPatchOver() {
	try {
		if (typeof game.over != "function" || game.over._qlWhmxPatched) {
			return;
		}
		const box = qlWhmxBox();
		box.originOver = game.over;
		const over = function () {
			const box = game._qlWhmxBox;
			if (!box || typeof box.originOver != "function") {
				return;
			}
			//场上没有秋礼：胜负结算完全走本体，不做任何干预
			try {
				if (typeof box.active == "function" && !box.active()) {
					return box.originOver.apply(this, arguments);
				}
			} catch (e) {}
			let dead = false;
			try {
				box.scanOwners();
				box.guards.forEach(function (player) {
					try {
						//只认还留在存活列表里的保护对象，已经离场的不再影响结算
						if (!Array.isArray(game.players) || game.players.indexOf(player) < 0) {
							return;
						}
						if (!box.aliveNow(player)) {
							dead = true;
						}
					} catch (e) {}
				});
			} catch (e) {}
			//只有秋礼本人被判死才救回来并取消这次结束，
			//剩下的正常胜负（包括只剩两人的残局）一律交给本体结算
			if (dead) {
				box.guards.forEach(function (player) {
					try {
						if (Array.isArray(game.players) && game.players.indexOf(player) >= 0) {
							box.keepAlive(player);
						}
					} catch (e) {}
				});
				return;
			}
			return box.originOver.apply(this, arguments);
		};
		over._qlWhmxPatched = true;
		game.over = over;
	} catch (e) {}
}

function qlWhmxPatchCheckResult() {
	try {
		if (typeof game.checkResult != "function" || game.checkResult._qlWhmxPatched) {
			return;
		}
		const box = qlWhmxBox();
		box.originCheckResult = game.checkResult;
		const check = function () {
			const box = game._qlWhmxBox;
			if (!box || typeof box.originCheckResult != "function") {
				return;
			}
			//场上没有秋礼：胜负判定原样转交
			try {
				if (typeof box.active == "function" && !box.active()) {
					return box.originCheckResult.apply(this, arguments);
				}
			} catch (e) {}
			try {
				box.scanOwners();
			} catch (e) {}
			box.guards.forEach(function (player) {
				try {
					box.keepAlive(player);
				} catch (e) {}
			});
			return box.originCheckResult.apply(this, arguments);
		};
		check._qlWhmxPatched = true;
		game.checkResult = check;
	} catch (e) {}
}

//玩家初始化时就装保护：对手可能抢在 enterGame 之前动手，只靠技能触发会晚一步
function qlWhmxPatchInit() {
	try {
		const proto = lib.element.Player.prototype;
		if (!proto || typeof proto.init != "function" || proto.init._qlWhmxInitPatched) {
			return;
		}
		const originInit = proto.init;
		const init = function () {
			const result = originInit.apply(this, arguments);
			try {
				if (qlWhmxIsOwner(this)) {
					qlWhmxInstall(this);
				}
				qlWhmxPatchArrays();
			} catch (e) {}
			return result;
		};
		init._qlWhmxInitPatched = true;
		proto.init = init;
	} catch (e) {}
}

//开局入口：模式可能覆盖 Player.prototype（含 init），进 start 前再补一次拦截
function qlWhmxPatchStart() {
	try {
		if (typeof game.start != "function" || game.start._qlWhmxPatched) {
			return;
		}
		const box = qlWhmxBox();
		box.originStart = game.start;
		const start = function () {
			const box = game._qlWhmxBox;
			if (!box || typeof box.originStart != "function") {
				return;
			}
			try {
				box.patch();
				box.patchArrays();
			} catch (e) {}
			const result = box.originStart.apply(this, arguments);
			try {
				box.patchArrays();
				box.scanOwners();
			} catch (e) {}
			return result;
		};
		start._qlWhmxPatched = true;
		game.start = start;
	} catch (e) {}
}

//每轮兜底扫描：只要场上是秋礼，就补上保护（不依赖技能是否触发过）
function qlWhmxScanOwners() {
	const pools = [];
	if (Array.isArray(game.players)) {
		pools.push(game.players);
	}
	if (Array.isArray(game.dead)) {
		pools.push(game.dead);
	}
	for (const pool of pools) {
		for (const player of pool) {
			try {
				if (player && !player._qlWhmxUndying && qlWhmxIsOwner(player)) {
					qlWhmxInstall(player);
				}
			} catch (e) {}
		}
	}
	//对手可能整体替换 game.players，这里按玩家表再兜一遍
	try {
		if (lib.playerOL) {
			for (const id in lib.playerOL) {
				const player = lib.playerOL[id];
				if (player && !player._qlWhmxUndying && qlWhmxIsOwner(player)) {
					qlWhmxInstall(player);
				}
			}
		}
	} catch (e) {}
}

//拦截“直接从存活列表移除”和“直接塞进 game.dead”
function qlWhmxPatchArrays() {
	try {
		const players = game.players;
		if (Array.isArray(players) && !players._qlWhmxRemove && typeof players.remove == "function") {
			const originRemove = players.remove;
			players.remove = function (item) {
				if (qlWhmxIsGuard(item)) {
					return;
				}
				return originRemove.apply(this, arguments);
			};
			players._qlWhmxRemove = true;
		}
		//拒绝把已被秋礼处决的人重新塞回存活列表（防“假装无敌”的复活逻辑）
		if (Array.isArray(players) && typeof players.push == "function" && !players._qlWhmxPushGuard) {
			const originPush = players.push;
			const filter = function (items) {
				return items.filter(function (item) {
					return !qlWhmxIsSlain(item);
				});
			};
			players.push = function () {
				return originPush.apply(this, filter(Array.prototype.slice.call(arguments)));
			};
			if (typeof players.add == "function") {
				const originAdd = players.add;
				players.add = function () {
					return originAdd.apply(this, filter(Array.prototype.slice.call(arguments)));
				};
			}
			if (typeof players.unshift == "function") {
				const originUnshift = players.unshift;
				players.unshift = function () {
					return originUnshift.apply(this, filter(Array.prototype.slice.call(arguments)));
				};
			}
			players._qlWhmxPushGuard = true;
		}
		//对方可能用 splice 直接把保护对象移出存活列表：存活人数一少就直接结算，必须当场插回
		if (Array.isArray(players) && typeof players.splice == "function" && !players._qlWhmxSpliceGuard) {
			const originSplice = players.splice;
			players.splice = function () {
				const kept = [];
				try {
					for (const item of this) {
						if (qlWhmxIsGuard(item)) {
							kept.push(item);
						}
					}
				} catch (e) {}
				const removed = originSplice.apply(this, arguments);
				for (const item of kept) {
					if (this.indexOf(item) < 0) {
						const seat = typeof item._qlWhmxSeat == "number" && item._qlWhmxSeat >= 0 ? item._qlWhmxSeat : 0;
						Array.prototype.splice.call(this, Math.min(seat, this.length), 0, item);
					}
				}
				return removed;
			};
			for (const name of ["pop", "shift"]) {
				const originMethod = players[name];
				if (typeof originMethod != "function") {
					continue;
				}
				players[name] = function () {
					const result = originMethod.apply(this, arguments);
					if (qlWhmxIsGuard(result) && this.indexOf(result) < 0) {
						const seat = typeof result._qlWhmxSeat == "number" && result._qlWhmxSeat >= 0 ? result._qlWhmxSeat : 0;
						Array.prototype.splice.call(this, Math.min(seat, this.length), 0, result);
					}
					return result;
				};
			}
			players._qlWhmxSpliceGuard = true;
		}
	} catch (e) {}
	try {
		const dead = game.dead;
		if (Array.isArray(dead) && !dead._qlWhmxPush && typeof dead.push == "function") {
			const originPush = dead.push;
			const filterDead = function (self, items) {
				return items.filter(function (item) {
					if (qlWhmxIsGuard(item)) {
						return false;
					}
					//被处决者允许留在死亡列表，但不能重复出现
					if (qlWhmxIsSlain(item) && self.indexOf(item) >= 0) {
						return false;
					}
					return true;
				});
			};
			dead.push = function () {
				return originPush.apply(this, filterDead(this, Array.prototype.slice.call(arguments)));
			};
			if (typeof dead.add == "function") {
				const originAdd = dead.add;
				dead.add = function () {
					return originAdd.apply(this, filterDead(this, Array.prototype.slice.call(arguments)));
				};
			}
			dead._qlWhmxPush = true;
		}
		//对方可能用 splice / remove 从死亡名单里“捞人”，被处决者必须立刻回到死亡列表
		if (Array.isArray(dead) && typeof dead.splice == "function" && !dead._qlWhmxSpliceGuard) {
			const originSplice = dead.splice;
			dead.splice = function () {
				const removed = originSplice.apply(this, arguments);
				try {
					for (const item of removed) {
						if (qlWhmxIsSlain(item) && this.indexOf(item) < 0) {
							Array.prototype.push.call(this, item);
						}
					}
				} catch (e) {}
				return removed;
			};
			dead._qlWhmxSpliceGuard = true;
		}
		if (Array.isArray(dead) && typeof dead.remove == "function" && !dead._qlWhmxRemoveGuard) {
			const originRemove = dead.remove;
			dead.remove = function (item) {
				const result = originRemove.apply(this, arguments);
				try {
					if (qlWhmxIsSlain(item) && this.indexOf(item) < 0) {
						Array.prototype.push.call(this, item);
					}
				} catch (e) {}
				return result;
			};
			dead._qlWhmxRemoveGuard = true;
		}
	} catch (e) {}
}

//兜底自愈：技能、血量、死亡标记、存活列表、game.dead
function qlWhmxRefresh(player) {
	if (!player || !player._qlWhmxUndying) {
		return;
	}
	qlWhmxStripOwnWrappers(player);
	if (!player._qlWhmxSkillsGuard && Array.isArray(player.skills)) {
		qlWhmxGuardSkills(player);
	}
	let needFix = false;
	const snapshot = player._qlWhmxSkills;
	if (snapshot && Array.isArray(player.skills)) {
		for (const skill of snapshot) {
			if (!player.skills.includes(skill)) {
				player.skills.push(skill);
				needFix = true;
			}
		}
	}
	if (qlWhmxHasClass(player, "dead")) {
		needFix = true;
	}
	if (typeof player.hp == "number" && player.hp <= 0) {
		needFix = true;
	}
	if (game.dead && game.dead.indexOf(player) >= 0) {
		needFix = true;
	}
	if (game.players && game.players.indexOf(player) < 0) {
		needFix = true;
	}
	if (!needFix) {
		return;
	}
	game.broadcastAll(function (target) {
		try {
			if (typeof target.hp == "number" && target.hp <= 0) {
				target.hp = 1;
			}
			try {
				const descriptor = typeof Element != "undefined" && Element.prototype ? Object.getOwnPropertyDescriptor(Element.prototype, "classList") : null;
				const list = descriptor && typeof descriptor.get == "function" ? descriptor.get.call(target) : target.classList;
				if (list) {
					if (list.contains("dead")) {
						list.remove("dead");
					}
					if (list.contains("turnedover")) {
						list.remove("turnedover");
					}
					if (list.contains("out")) {
						list.remove("out");
					}
				}
			} catch (e) {}
			if (target.node) {
				if (target.node.hp) {
					target.node.hp.show();
				}
				if (target.node.count) {
					target.node.count.show();
				}
				if (target.node.equips) {
					target.node.equips.show();
				}
			}
			if (typeof target.update == "function") {
				target.update();
			}
		} catch (e) {}
	}, player);
	try {
		if (game.dead && game.dead.indexOf(player) >= 0) {
			game.dead.splice(game.dead.indexOf(player), 1);
		}
	} catch (e) {}
	if (game.players && game.players.indexOf(player) < 0 && qlWhmxInGame(player)) {
		const seat = typeof player._qlWhmxSeat == "number" && player._qlWhmxSeat >= 0 ? player._qlWhmxSeat : game.players.length;
		game.players.splice(Math.min(seat, game.players.length), 0, player);
		qlWhmxFixLinks(player);
	}
}

//解除保护（换角色/换局时用，避免把保护带到别的武将身上）
function qlWhmxRelease(player) {
	try {
		player._qlWhmxUndying = false;
		qlWhmxGuards.delete(player);
		if (player._qlWhmxSkillsGuard) {
			const real = player._qlWhmxRealSkills;
			if (Array.isArray(real)) {
				//换武将时按当前角色名重建技能，避免把 ql_whmx 带到别的武将身上
				const skills = [];
				for (const name of [player.name1, player.name2]) {
					if (!name || !lib.character || !lib.character[name]) {
						continue;
					}
					for (const skill of lib.character[name].skills || []) {
						if (!skills.includes(skill)) {
							skills.push(skill);
						}
					}
				}
				for (const skill of real) {
					if (skill != "ql_whmx" && !skills.includes(skill)) {
						skills.push(skill);
					}
				}
				real.length = 0;
				for (const skill of skills) {
					real.push(skill);
				}
				try {
					delete player.skills;
				} catch (e) {}
				player.skills = real;
			}
			player._qlWhmxSkillsGuard = false;
		}
	} catch (e) {}
}

function qlWhmxTick() {
	qlWhmxPatch();
	qlWhmxPatchArrays();
	qlWhmxScanOwners();
	qlWhmxSyncSlainSet();
	qlWhmxTickSlains();
	if (!qlWhmxGuards.size) {
		return;
	}
	qlWhmxGuards.forEach(function (player) {
		try {
			//换了武将就解除保护
			const currentName = player.name1 || player.name;
			if (player._qlWhmxName && currentName && currentName !== player._qlWhmxName) {
				qlWhmxRelease(player);
				return;
			}
			//换局后旧的玩家对象不再守护，避免污染新的一局
			if (lib.playerOL && player.playerid !== undefined) {
				const current = lib.playerOL[player.playerid];
				if (current && current !== player) {
					qlWhmxRelease(player);
					return;
				}
			}
			qlWhmxRefresh(player);
		} catch (e) {}
	});
}

//给技能持有者安装保护
game.qlWhmxGuard = function (player) {
	if (!player) {
		return player;
	}
	if (player._qlWhmxSlain) {
		qlWhmxClearSlain(player);
	}
	const first = !player._qlWhmxUndying;
	qlWhmxInstall(player);
	qlWhmxKeepAlive(player);
	qlWhmxPatch();
	qlWhmxPatchArrays();
	if (first) {
		game.log(player, "获得了绝对保护");
	}
	return player;
};

game.qlWhmxIsGuarded = qlWhmxIsGuard;

//无视任何技能，把人直接处死（数组操作 + 界面状态在主机和客户端同步执行）
game.qlWhmxKill = async function (target, source) {
	if (!target || qlWhmxIsGuard(target)) {
		return false;
	}
	//先打上“已被秋礼处决”的标记，之后任何复活/捞人逻辑都会被顶回去
	qlWhmxMarkSlain(target);
	qlWhmxStripOwnWrappers(target);
	game.broadcastAll(function (target) {
		try {
			target._qlWhmxSlain = true;
			target._qlWhmxSlainName = target.name1 || target.name;
			target._qlWhmxSlainAt = Date.now();
			target._qlWhmxSlainRound = typeof game.roundNumber == "number" ? game.roundNumber : null;
		} catch (e) {}
		try {
			const descriptor = typeof Element != "undefined" && Element.prototype ? Object.getOwnPropertyDescriptor(Element.prototype, "classList") : null;
			const list = descriptor && typeof descriptor.get == "function" ? descriptor.get.call(target) : target.classList;
			if (list) {
				if (!list.contains("dead")) {
					list.add("dead");
				}
				if (list.contains("turnedover")) {
					list.remove("turnedover");
				}
				if (list.contains("out")) {
					list.remove("out");
				}
			}
		} catch (e) {}
		try {
			if (typeof target.removeLink == "function") {
				target.removeLink();
			}
			if (target.node) {
				if (target.node.count) {
					target.node.count.innerHTML = "0";
				}
				if (target.node.hp) {
					target.node.hp.hide();
				}
				if (target.node.equips) {
					target.node.equips.hide();
				}
				if (target.node.count) {
					target.node.count.hide();
				}
			}
			if (target.previous && target.next) {
				target.previous.next = target.next;
				target.next.previous = target.previous;
			}
			//用原生数组方法，绕开任何一方对 players / dead 的方法改写
			if (Array.isArray(game.players)) {
				let index = game.players.indexOf(target);
				while (index >= 0) {
					Array.prototype.splice.call(game.players, index, 1);
					index = game.players.indexOf(target);
				}
			}
			if (Array.isArray(game.dead) && game.dead.indexOf(target) < 0) {
				Array.prototype.push.call(game.dead, target);
			}
			if (_status.dying) {
				_status.dying.remove(target);
			}
			target.hp = 0;
			if (typeof target.update == "function") {
				target.update();
			}
		} catch (e) {
			console.error("五花米线：强制死亡同步失败", e);
		}
	}, target);
	//本地再兜一次，避免广播实现差异导致主机状态没有落地
	try {
		if (Array.isArray(game.players)) {
			let index = game.players.indexOf(target);
			while (index >= 0) {
				Array.prototype.splice.call(game.players, index, 1);
				index = game.players.indexOf(target);
			}
		}
		if (Array.isArray(game.dead) && game.dead.indexOf(target) < 0) {
			Array.prototype.push.call(game.dead, target);
		}
		if (typeof target.hp == "number") {
			target.hp = 0;
		}
	} catch (e) {}
	try {
		if (typeof game.log == "function") {
			game.log(target, "被", source || "秋礼", "令其立即死亡");
		}
	} catch (e) {}
	//死亡后按本体规则弃掉其所有牌（forceDie 跳过濒死相关的技能）
	try {
		const cards = target.getCards("hej");
		if (cards && cards.length) {
			await target.discard(cards).set("forceDie", true);
		}
	} catch (e) {}
	try {
		if (typeof game.checkResult == "function") {
			game.checkResult();
		}
	} catch (e) {}
	return true;
};

//模块加载时先拦截一次，之后每隔 120ms 兜底检查
try {
	qlWhmxPatch();
	qlWhmxPatchArrays();
} catch (e) {}
if (typeof setInterval == "function" && game && !game._qlWhmxTicker) {
	game._qlWhmxTicker = setInterval(qlWhmxTick, 120);
}
