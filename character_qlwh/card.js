import { lib, game, ui, get, ai, _status } from '../../../noname.js'

const cards = {
	ql_tongbi: {
		derivation: "ql_efeiliusi",
		type: "equip",
		fullskin: true,
		subtype: "equip1",
		distance: { attackFrom: -4 },
		skills: ["ql_mingyong"],
		destroy: true,
		ai: {
			equipValue: 7,
		},
	},
	ql_duanpo: {
		derivation: "ql_efeiliusi",
		type: "equip",
		fullskin: true,
		subtype: "equip1",
		distance: { attackFrom: -2 },
		skills: ["ql_duiying"],
		destroy: true,
		ai: {
			equipValue: 7,
		},
	},
	ql_zhuiming: {
		derivation: "ql_efeiliusi",
		type: "equip",
		fullskin: true,
		subtype: "equip1",
		distance: { attackFrom: -2 },
		skills: ["ql_dishuanganshi"],
		destroy: true,
		ai: {
			equipValue: 7,
		},
	},
	ql_anyizhigong: {
		derivation: "ql_weilusi",
		cardcolor: "diamond",
		type: "equip",
		fullskin: true,
		subtype: "equip1",
		distance: { attackFrom: -4 },
		skills: ["ql_anyizhigong_skill"],
		ai: {
			equipValue: 7,
		},
	},
	ql_anyizhidao: {
		derivation: "ql_zhaoxin",
		cardcolor: "spade",
		type: "equip",
		fullskin: true,
		subtype: "equip1",
		distance: { attackFrom: -2 },
		skills: ["ql_anyizhidao_skill"],
		ai: {
			equipValue: 7,
		},
		async onLose(event, trigger, player) {
			const skill = "ql_anyizhidao_skill";
			player.clearMark(skill, false);
		},
	},
	ql_anyizhijian: {
		derivation: "ql_jianmo",
		cardcolor: "heart",
		type: "equip",
		fullskin: true,
		subtype: "equip1",
		distance: { attackFrom: -1 },
		skills: ["ql_cisix"],
		ai: {
			equipValue: 7,
		},
	},
	qlyuewanggoujianjian: {
		derivation: "qlgoujian",
		//image: "ext:五花米线/"
		cardcolor: "club",
		type: "equip",
		fullskin: true,
		subtype: "equip1",
		distance: { attackFrom: -3 },
		skills: ["qlyuewanggoujianjian"],
		ai: {
			equipValue: 6.7,
		},
	},
	//记忆晶石：由大黄蜂的工具〖记忆晶石〗生成
	ql_jiyi_jingshi: {
		type: "equip",
		subtype: "equip2",
		fullskin: false,
		cardcolor: "diamond",
		enable: true,
		filterTarget: () => true,
		async content(event, trigger, player) {
			const target = event.target;
			const cards = event.cards.slice();
			event.cards = [];
			player.$give(cards[0], target, false);
			await target.equip(cards[0]);
		},
		skills: ["ql_jiyi_jingshi_skill"],
		async onLose(event, trigger, player) {
			await player.loseHp(1);
		},
		ai: {
			equipValue: 5,
			basic: {
				equipValue: 5,
			},
		},
	},
};
export default cards;
