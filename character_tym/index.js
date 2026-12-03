import { lib, game, ui, get, ai, _status } from "../../../noname.js";
import characters from "./character.js";
import cards from "./card.js";
import pinyins from "./pinyin.js";
import skills from "./skill.js";
import translates from "./translate.js";
import characterIntros from "./intro.js";
import characterFilters from "./characterFilter.js";
import characterTitles from "./characterTitle.js";
import characterReplaces from "./characterReplace.js";
import dynamicTranslates from "./dynamicTranslate.js";
import voices from "./voices.js";
import { characterSort, characterSortTranslate } from "./sort.js";

const characterPack = {
	name: "tym",
	connect: true,
	connectBanned: [],
	perfectPair: {},
	character: { ...characters },
	characterSort: {
		tym: characterSort,
	},
	characterSubstitute: {
		ql_baimei: [
			["ql_baimei_sheng", []],
			["ql_baimei_shuai", []],
		],
	},
	characterFilter: { ...characterFilters },
	characterTitle: { ...characterTitles },
	dynamicTranslate: { ...dynamicTranslates },
	characterIntro: { ...characterIntros },
	characterReplace: { ...characterReplaces },
	card: { ...cards },
	skill: { ...skills },
	translate: { ...translates, ...voices, ...characterSortTranslate },
	pinyins: { ...pinyins },
};
lib.translate["tym_character_config"] = "<span style='color:#F4E50D;font-weight:bold'>天涯门</span>";
export { characterPack };