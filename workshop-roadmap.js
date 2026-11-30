// Product roadmap: read-only projection of existing workshop cards.
const phases=[["Наше пространство","Удобно взаимодействовать ежедневно",["Оба аккаунта работают","Общение на ПК и телефоне","Видно присутствие","Доступны проявления внимания","Проверены приватность и доступы","Оба участника приняли пространство"],"Общий чат|Прямой вход|Подключение второй|мессенджер|смайл|стикер|подарки|Хранитель в общем чате|инженерный долг"],["Познание двух душ","Открывать новые стороны друг друга",["Личное исследование доступно","Прогресс сохраняется","Раскрытие добровольное","Различия и совпадения становятся поводами для общения","Пройден совместный квест","Оба хотят продолжать"],"исследование связи|начальной анкеты|раскрытие личностей"],["Первое путешествие","Вместе исследовать неизвестное",["Хранитель создаёт приключение","Доступно асинхронное исследование","Есть совместные решения","Знания проверяемы","Решения влияют на сюжет","Результат сохраняется","Оба хотят следующего путешествия"],"исследование связи|совместные приключения|совместное обучение"],["Живая галактика","Накапливать совместную историю",["Миры сохраняются","События изменяют мир","Хранитель учитывает разрешённую историю","Приключения связаны","Можно возвращаться в миры","Факты отделены от вымысла"],"интерактивная вселенная|миры общих|дневник|долговременная память"],["Совместное хобби","Возвращаться по собственному желанию",["Оба добровольно возвращаются","Каждый инициирует активности","Хранитель предлагает новые события","Игра порождает реальные занятия","Не требуется ручное создание каждого сценария","Оба хотят развивать мир"],"совместное обучение|совместные приключения|подарки|развитие личности|медиатор|будущее вселенной"]];
export function renderRoadmap(root,cards,openCard,states){
 root.replaceChildren();
 const el=(tag,text,parent=root,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;parent.append(e);return e};
 const hero=el("section","",root,"roadHero");
 el("h1","Две души",hero);el("h2","Прожить вместе лучшую жизнь",hero);
 el("p","Наша живая Вселенная, совместная игра и хобби. Исследуем друг друга и неизвестные миры, общаемся и создаём общую историю.",hero);
 el("strong","Успех: нам обоим интересно проводить здесь время и возвращаться по собственному желанию.",hero);
 el("p","Версия 1.0 · рабочая концепция · совместное утверждение ожидается",hero);
 el("h2","Текущий этап: 01. Наше пространство");
 el("p","Приёмка не завершена. Ближайший игровой рубеж — первое путешествие. Порядок квестов и путешествия требует согласования.");
 const nav=el("nav","",root,"roadNav"),panel=el("section","",root,"productTile");
 nav.setAttribute("aria-label","Путь развития Вселенной");
 nav.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin:24px 0;position:relative";
 let selected=Number(root.dataset.roadmapPhase||0);
 if(!Number.isInteger(selected)||selected<0||selected>=phases.length)selected=0;
 function show(i){selected=i;root.dataset.roadmapPhase=String(i);panel.replaceChildren();[...nav.children].forEach((b,j)=>{b.classList.toggle("viewActive",i===j);b.setAttribute("aria-pressed",String(i===j))});
 const [name,goal,criteria,pattern]=phases[i];el("h2",name,panel);el("p",goal,panel);el("h3","Когда считаем этап достигнутым",panel);
 const list=el("ul","",panel,"roadCriteria");for(const c of criteria)el("li","Не подтверждено — "+c,list);
 el("p","Подтверждение критериев ожидается.",panel);
 el("h3","Связанные карточки (предварительный подбор)",panel);
 const matched=cards.filter(c=>!c.archived_at&&new RegExp(pattern,"i").test(c.title));
 for(const c of matched){const b=el("button",c.title+" · "+(states[c.status]||c.status),panel,"roadCard");b.onclick=()=>openCard(c)}
 if(!matched.length)el("p","Нет связанных карточек.",panel);
 }
 phases.forEach((p,i)=>{const b=el("button","",nav);b.style.cssText="min-height:145px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;border-radius:14px;background:radial-gradient(ellipse at top,#42345c,#1b1a2a)";const orb=el("span",String(i+1).padStart(2,"0"),b);orb.style.cssText="display:grid;place-items:center;width:42px;height:42px;border-radius:50%;border:1px solid #a38acb;background:#6e519255;font-size:18px";el("strong",p[0],b);const hint=el("small",i===0?"Текущий этап":p[1],b);hint.style.color="#c5b7df";b.onclick=()=>show(i)});show(selected);
 el("p","Критерии пока доступны только для чтения. Подтверждения и постоянные связи будут добавлены после согласования модели данных.");
}
