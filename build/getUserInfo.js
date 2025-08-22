// 기존 코드와 구조는 그대로 두고, await가 필요한 부분을 async IIFE로 감쌈
(async function(){
    // --- 보완: 모든 window/iframe의 document를 재귀적으로 수집 ---
    function getAllDocuments(win) {
        const docs = [];
        try {
            docs.push(win.document);
            const iframes = win.document.querySelectorAll('iframe');
            for (const iframe of iframes) {
                try {
                    if (iframe.contentWindow && iframe.contentDocument) {
                        docs.push(...getAllDocuments(iframe.contentWindow));
                    }
                } catch (e) {}
            }
        } catch (e) {}
        return docs;
    }

    // --- 보완: 라벨 후보 확장 및 느슨한 매칭 ---
    const moneyLabels = ['게임중머니', '머니', '잔액', 'Balance', '금액', 'money'];
    const pointLabels = ['포인트', 'Point', '적립', 'point'];
    const nicknameLabels = ['닉네임', 'ID', '아이디', 'User', 'user'];
    const nicknameSelectors = ['.nickname', '.user-nickname', '[data-user-nickname]'];

    function looseLabelMatch(labelText, target) {
        return target.includes(labelText) ||
            (labelText === '머니' && /머니|잔액|balance|금액|money/i.test(target)) ||
            (labelText === '포인트' && /포인트|point|적립/i.test(target)) ||
            (labelText === '닉네임' && /닉네임|id|아이디|user/i.test(target));
    }

    // --- 보완: 모든 document에서 라벨 기반 값 추출 ---
    function extractValueAllDocs(labelTexts, docs) {
        for (const doc of docs) {
            const labels = Array.from(doc.querySelectorAll('div,span,p,label'));
            for (const label of labels) {
                const labelText = label.textContent.trim();
                if (labelTexts.some(t => looseLabelMatch(t, labelText))) {
                    const account = label.parentElement?.querySelector('.account');
                    if (account) return account.textContent.replace(/[^\u0000-9.,]/g,'')||'';
                    if (label.nextElementSibling) return label.nextElementSibling.textContent.replace(/[^\u0000-9.,]/g,'')||'';
                    if (label.nextSibling && label.nextSibling.nodeType === 3) {
                        const txt = label.nextSibling.textContent.trim().replace(/[^\u0000-9.,]/g,'');
                        if (txt) return txt;
                    }
                }
            }
        }
        return '';
    }

    // --- 보완: 모든 document에서 닉네임 추출 ---
    async function pollNicknameAllDocs(docs, maxTries = 30, interval = 100) {
        let nickname = '';
        let tries = 0;
        while (tries < maxTries) {
            // 1) 셀렉터 기반
            for (const doc of docs) {
                for (const sel of nicknameSelectors) {
                    const elem = doc.querySelector(sel);
                    if (elem && elem.textContent.trim()) {
                        nickname = elem.textContent.trim();
                        console.log('nickname 추출:', nickname);
                        return nickname;
                    }
                }
            }
            // 2) 라벨 기반
            for (const doc of docs) {
                const labels = Array.from(doc.querySelectorAll('div,span,p,label'));
                for (const label of labels) {
                    const labelText = label.textContent.trim();
                    if (nicknameLabels.some(t => looseLabelMatch(t, labelText))) {
                        if (label.nextElementSibling && label.nextElementSibling.textContent.trim()) {
                            nickname = label.nextElementSibling.textContent.trim();
                            console.log('nickname 추출(라벨):', nickname);
                            return nickname;
                        }
                        if (label.nextSibling && label.nextSibling.nodeType === 3) {
                            const txt = label.nextSibling.textContent.trim();
                            if (txt) {
                                nickname = txt;
                                console.log('nickname 추출(라벨txt):', nickname);
                                return nickname;
                            }
                        }
                    }
                }
            }
            if (tries === 0) console.log('nickname 추출 대기: 후보 요소 없음');
            await new Promise(res => setTimeout(res, interval));
            tries++;
        }
        console.log('nickname 추출 실패: 후보 요소 끝까지 없음');
        return '';
    }

    // --- 보완: 머니/포인트 폴링 ---
    async function pollMoneyPointAllDocs(docs, prevMoney, prevPoint, maxTries = 30, interval = 100) {
        let money = prevMoney;
        let point = prevPoint;
        let tries = 0;
        let lastNonEmpty = {money:'', point:''};
        while (tries < maxTries) {
            await new Promise(res=>setTimeout(res,interval));
            money = extractValueAllDocs(moneyLabels, docs) || money;
            point = extractValueAllDocs(pointLabels, docs) || point;
            if (money) lastNonEmpty.money = money;
            if (point) lastNonEmpty.point = point;
            if (money !== prevMoney || point !== prevPoint) break;
            tries++;
        }
        return lastNonEmpty;
    }

    // --- 기존 코드 시작 ---
    const labels=Array.from(document.querySelectorAll('div,span,p,label'));
    const labelList=labels.map(el=>el.textContent.trim()).filter(Boolean);
    function extractValue(labelText){
        const label=labels.find(el=>el.textContent.trim().includes(labelText));
        if(label){
            const account=label.parentElement?.querySelector('.account');
            if(account)return account.textContent.replace(/[^\u0000-9.,]/g,'')||'';
            if(label.nextElementSibling)return label.nextElementSibling.textContent.replace(/[^\u0000-9.,]/g,'')||'';
        }
        return '';
    }
    // 닉네임을 .btn_myinfo .nickname selector로 추출 (최대 3초 대기)
    let nickname = '';
    let nicknameTries = 0;
    while (nicknameTries < 30) {
        const nicknameElem = document.querySelector('.nickname');
        if (nicknameElem) {
            nickname = nicknameElem.textContent.trim();
            console.log('nickname 추출:', nickname);
            break;
        } else {
            if (nicknameTries === 0) console.log('nickname 추출 대기: .btn_myinfo .nickname 요소 없음');
            // await를 사용할 수 있도록 즉시실행 async 함수로 감쌈
            await (async () => { await new Promise(res => setTimeout(res, 100)); })();
        }
        nicknameTries++;
    }
    if (!nickname) {
        console.log('nickname 추출 실패: .btn_myinfo .nickname 요소 끝까지 없음');
    }
    let prevMoney=extractValue('게임중머니');
    let prevPoint=extractValue('포인트');
    if('__TYPE__'==='money'){
        const refreshBtn=document.querySelector('svg[data-testid="RefreshIcon"]');
        if(refreshBtn)refreshBtn.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));
    }else if('__TYPE__'==='point'){
        const pointBtn=Array.from(document.querySelectorAll('button')).find(btn=>btn.className.includes('MuiButton-containedPrimary'));
        if(pointBtn)pointBtn.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));
    }
    let money=prevMoney;
    let point=prevPoint;
    let tries=0;
    let lastNonEmpty={money:'',point:'',nickname:nickname};
    while(tries<30){
        await (async () => { await new Promise(res=>setTimeout(res,100)); })();
        money=extractValue('게임중머니');
        point=extractValue('포인트');
        if(money)lastNonEmpty.money=money;
        if(point)lastNonEmpty.point=point;
        if(money!==prevMoney||point!==prevPoint)break;
        tries++;
    }
    // --- 보완: iframe/여러 라벨/폴링/여러 닉네임 방식으로도 추가 추출 ---
    try {
        const docs = getAllDocuments(window);

        // 닉네임 폴링 (기존 닉네임이 없을 때만)
        if (!lastNonEmpty.nickname) {
            lastNonEmpty.nickname = await pollNicknameAllDocs(docs);
        }

        // 머니/포인트 초기값 추출 (기존 값이 없을 때만)
        if (!lastNonEmpty.money) {
            lastNonEmpty.money = extractValueAllDocs(moneyLabels, docs);
        }
        if (!lastNonEmpty.point) {
            lastNonEmpty.point = extractValueAllDocs(pointLabels, docs);
        }

        // 머니/포인트 폴링 (기존 값이 없을 때만)
        if (!lastNonEmpty.money || !lastNonEmpty.point) {
            const polled = await pollMoneyPointAllDocs(docs, lastNonEmpty.money, lastNonEmpty.point);
            if (!lastNonEmpty.money) lastNonEmpty.money = polled.money;
            if (!lastNonEmpty.point) lastNonEmpty.point = polled.point;
        }
    } catch(e) {
        console.log('[getUserInfo.js 보완] iframe/폴링/라벨 확장 중 오류:', e);
    }

    // 닉네임, 머니, 포인트 중 하나라도 값이 있으면 성공으로 간주
    return {
        nickname: lastNonEmpty.nickname,
        money: lastNonEmpty.money,
        point: lastNonEmpty.point
    };
})();
