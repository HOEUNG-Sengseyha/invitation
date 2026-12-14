export type MLang = "km" | "en";
export const M = {
  en: {
    guests: "Guests", opened: "Opened link", coming: "Coming", people: "people", cantCome: "Can't come", noReply: "No reply",
    add: "1. Add guests", addHelp: "One name per line. Each guest gets their own link and sees only their own name.", placeholder: "Sok Dara\nChan Sophea", create: "Create links",
    msg: "2. Message to send", msgHelp: "{name} becomes the guest's name, {couple} the couple and {link} their link. Kept on this device.", original: "Use the original message",
    links: "3. Guest links", download: "Download list", search: "Search a name", all: "All", opt_opened: "Opened", opt_not: "Not opened", opt_coming: "Coming", opt_declined: "Can't come", opt_noreply: "No reply",
    copyMsg: "Copy message", copyLink: "Copy link", share: "Share…", edit: "Edit", del: "Delete", notOpened: "Not opened yet", openedX: "Opened ×", comingB: "Coming", declinedB: "Can't come", noReplyB: "No reply",
    created: "Created", msgCopied: "Message copied", linkCopied: "Link copied", confirmDel: "Delete", namePrompt: "Guest name",
    wishes: "Wishes", wishesHelp: "Hidden wishes stay here but don't show on the invitation.", noWishes: "No wishes yet.", hide: "Hide", show: "Show", hiddenB: "Hidden", delWish: "Delete this wish?",
    yourInv: "your invitation", sub: "Add your guests, send each one their own link, and see who is coming.", private: "This is your private page. Please don't share this link with others.", view: "View invitation ↗", invalid: "This private link is not valid.", loading: "Loading…",
  },
  km: {
    guests: "ភ្ញៀវ", opened: "បានបើកតំណ", coming: "នឹងចូលរួម", people: "នាក់", cantCome: "មិនអាចមក", noReply: "មិនទាន់ឆ្លើយ",
    add: "១. បន្ថែមភ្ញៀវ", addHelp: "ឈ្មោះមួយក្នុងមួយបន្ទាត់។ ភ្ញៀវម្នាក់ៗមានតំណផ្ទាល់ខ្លួន ហើយឃើញតែឈ្មោះរបស់ខ្លួនប៉ុណ្ណោះ។", placeholder: "សុខ ដារា\nចាន់ សុភា", create: "បង្កើតតំណ",
    msg: "២. សារដែលត្រូវផ្ញើ", msgHelp: "{name} ជាឈ្មោះភ្ញៀវ {couple} ជាកូនកំលោះកូនក្រមុំ និង {link} ជាតំណរបស់ភ្ញៀវ។ រក្សាទុកក្នុងឧបករណ៍នេះ។", original: "ប្រើសារដើម",
    links: "៣. តំណភ្ញៀវ", download: "ទាញយកបញ្ជី", search: "ស្វែងរកឈ្មោះ", all: "ទាំងអស់", opt_opened: "បានបើក", opt_not: "មិនទាន់បើក", opt_coming: "នឹងចូលរួម", opt_declined: "មិនអាចមក", opt_noreply: "មិនទាន់ឆ្លើយ",
    copyMsg: "ចម្លងសារ", copyLink: "ចម្លងតំណ", share: "ចែករំលែក…", edit: "កែ", del: "លុប", notOpened: "មិនទាន់បើក", openedX: "បានបើក ×", comingB: "នឹងចូលរួម", declinedB: "មិនអាចមក", noReplyB: "មិនទាន់ឆ្លើយ",
    created: "បានបង្កើត", msgCopied: "បានចម្លងសារ", linkCopied: "បានចម្លងតំណ", confirmDel: "លុប", namePrompt: "ឈ្មោះភ្ញៀវ",
    wishes: "ពាក្យជូនពរ", wishesHelp: "ពាក្យជូនពរដែលបានលាក់ នៅតែមានទីនេះ ប៉ុន្តែមិនបង្ហាញលើសំបុត្រអញ្ជើញទេ។", noWishes: "មិនទាន់មានពាក្យជូនពរទេ។", hide: "លាក់", show: "បង្ហាញ", hiddenB: "បានលាក់", delWish: "លុបពាក្យជូនពរនេះ?",
    yourInv: "សំបុត្រអញ្ជើញរបស់អ្នក", sub: "បន្ថែមភ្ញៀវ ផ្ញើតំណផ្ទាល់ខ្លួនទៅម្នាក់ៗ ហើយមើលថាអ្នកណានឹងមក។", private: "នេះជាទំព័រឯកជនរបស់អ្នក។ សូមកុំចែករំលែកតំណនេះជាមួយអ្នកដទៃ។", view: "មើលសំបុត្រអញ្ជើញ ↗", invalid: "តំណឯកជននេះមិនត្រឹមត្រូវទេ។", loading: "កំពុងផ្ទុក…",
  },
} as const;
export type MDict = (typeof M)["en"];
