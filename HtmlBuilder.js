class HtmlBuilder{

    constructor(htmlSchema) {
        this.htmlSchema = htmlSchema; // Подгружаю схему
        this.html_config = htmlSchema.html_config; // Конфиг html 
        this.head_config = htmlSchema.head_config; // Конфиг head
        this.body = htmlSchema.body; // Весь body
        this.script_up = htmlSchema.script_config.up ?? []; // Скрипт, который стоит в начале html файла
        this.script_down = htmlSchema.script_config.down ?? []; // Скрипт, который стоит в конце html файла
    }

    createHtml(){ // Собирает весь html файл (Формы пока не обрабатывает)
        const html_configHtml = this.createAttributeHtml(this.html_config); // Создание настроек html файла
        const head_configHtml = Object.keys(this.head_config).map(key => this.createHeadConfigHtml(key, this.head_config)) // Создание head со всеми объектами
        const bodyHtml = this.body.map(key => this.createBodyHtml(key)) // Создание body со всеми объектами

        let script_upHtml = [];
        let script_downHtml = [];
        if (this.script_up) { script_upHtml = this.script_up.map(obj => this.createScriptHtml(obj));}
        if (this.script_down) { script_downHtml = this.script_down.map(obj => this.createScriptHtml(obj));}
        

        return `
        <!DOCTYPE html>
        <html ${html_configHtml}>
        ${script_upHtml.join("/n")}
        <head>
        ${head_configHtml.join("\n")}
        </head>

        <body>
        ${bodyHtml.join("\n")}
        </body>
        ${script_downHtml.join("\n")}
        </html>
        `

    }

    createAttributeHtml(attrs, exclude = [], objList = []){ // Создание любых аттрибутов (Работает, но нужны правки) (Комментарии после правок)
        let res = ``;
        if (Array.isArray(attrs) ) { 
            console.log(attrs, " IsArray");
        }

        else {
            if (objList.length === 0){
                for (let k in attrs) {
                    if (exclude.includes(k)) continue;
                    res += `${k}= "${attrs[k]}" `;
                }
            }
            else if (!exclude.includes(attrs)) { // Хотел сделать создание title через это
                res += `${attrs}= "${objList[attrs]}" `
            }
        }
        
        return res
    }


    createHeadConfigHtml(key, objList) { //Сборка массива head
        let res = ``;

        switch (true) {
            case Array.isArray(objList[key]): // Если попал массив - перебор всех объектов внутри через map
                let preres = objList[key].map(k => {
                    let rs = ``;

                    switch (true) { // Сортировка по ключу попавшего массива
                        case key.includes("meta"):
                            rs = `<meta ${this.createAttributeHtml(k)}/>`;
                            break;
                        case key.includes("link"):
                            rs = `<link ${this.createAttributeHtml(k)}/>`;
                            break;
                        case key.includes("base"):
                            rs = `<base ${this.createAttributeHtml(k)}/>`;
                            break;
                        case key.includes("script"): // Добавление скрипта пока через файл. Если скрипт простой и без "", то можно в json через script прописать
                            rs = this.createScriptHtml(k);
                            break;
                        case key.includes("template"):
                            console.log("Прошел");
                            rs = `<template>
                            ${this.createBodyHtml(k)}
                            </template>`
                            break;
                        default:
                            rs = `<${key} ${this.createAttributeHtml(k, ["text"])}> 
                            ${k.text}
                            </${key}>`;
                            break;
                    }

                    return rs
                });

                res = preres.join("\n"); // Код перебрал все ключи внутри массива и распаковал это одним текстом в res
                break;
            case key.includes("style"): // Обработка style
                res = `<${key}>
                ${this.createStyleHtml(objList[key])}
                </${key}>`;
                break;
            case key.includes("noscript"):
                res = `<noscript>
                ${this.createHeadConfigHtml(objList[key])}
                </noscript>`
                break;
            case typeof objList[key] === "object" && !(key.includes("noscript")): // Обработка объектов
                res = `<${key}>
                ${this.createAttributeHtml(objList[key])}
                </${key}>`;
                break;
            default:
                res = `<${key}> 
                ${objList[key]} 
                </${key}>`
                break;
        }

        return res
    }

    createStyleHtml(key) { // Создание html кода style
        let preres = [];
        let res = ``;

        for (let i in key) { // Работает почти как атрибуты. Перебирает ключи - значения, только записывает по другому
            let rs = [];
            rs.push(`${i} {`);

            let chKey = key[i];

            for (let k in chKey){
                rs.push(`${k}: ${chKey[k]};`)
            }
            rs.push(`}`);

            preres.push(rs.join("\n"));
        }
        res = preres.join("\n");
        return res
    }

    createBodyHtml(obj){ // Создание html кода body
        const exclude = ["img", "br", "hr", "source", "track"];

        let res = ``;
        let preres = [];
        let el = "";

        for (let key in obj) {
            let middle = ``;
            switch(true) { // перебирает все поля, но если у поля есть дети в ins\inside, то перезапускает скрипт передав ins\inside
                case key.includes("el"):
                    if (obj[key] in exclude){
                        if ("attribute" in obj){
                            middle = `<${obj[key]} ${this.createAttributeHtml(obj.attribute)} />`;
                            preres.push(middle);
                            break;
                        }
                        else {
                            middle = `<${obj[key]} />`
                            preres.push(middle);
                            break;
                        }
                    }
                    else {
                        if ("attribute" in obj) {
                            middle = `<${obj[key]} ${this.createAttributeHtml(obj.attribute)}>`;
                            preres.push(middle);
                            el = key;
                            break;
                        }
                        else {
                            middle = `<${obj[key]}>`;
                            preres.push(middle);
                            el = key;
                            break;
                        }
                    }
                    
                case key.includes("text"): // Пока что внутристрочные объекты типа i или br и т.п. пишутся внутри text 
                    if (typeof obj[key] === "object") middle = this.createTextHtml(obj[key]);
                    else middle = `${obj[key]}`;
                    preres.push(middle);
                    break;
                case key.includes("ins"):
                    middle = obj[key].map(k => this.createBodyHtml(k));
                    preres.push(middle.join("\n"));
                    break;
                case key.includes("script"):
                    middle = obj[key].map(k => this.createScriptHtml(k));
                    preres.push(middle.join("\n"));
                    break;
            }

        }
        
        preres.push(`</${obj[el] ?? ""}>`)
        res = preres.join("\n")

        return res
    }

    createTextHtml(obj){ // Собирает текст. Думаю потом сделать чтобы был массив и он его перебирал. Внутри объекты с самим текстом и br/i и т.д.
        let res = ``;
        let preres = [];

        for (let k in obj) {
            preres.push(`${obj[k]}`);
        }
        res = preres.join("\n");

        return res
    }

    createScriptHtml(obj) { // Сборка html кода скрипта
        let res = ``;

        if (obj.file) {
            res = `<script ${this.createAttributeHtml(obj, ["file" ?? "/", "script"])}>
            ${fs.readFileSync(path.resolve(obj.file), "utf-8")}
            </script>`; // Читает скрипт из файла
        }
        else {
            res = `<script ${this.createAttributeHtml(obj, ["script" ?? "/"])}> ${obj.script ?? ""} </script>`;
        }

        return res
    }
}

const fs = require("fs");
const path = require("path");
const beautify = require("js-beautify").html;

const data = fs.readFileSync("./schemes/test_schema.json", "utf-8");
const schema = JSON.parse(data);

const html = new HtmlBuilder(schema);
const htmlResult = beautify(html.createHtml(), { indent_size: 4});

fs.writeFileSync("./views/index.html", htmlResult, "utf-8");

console.log("Файл создан");
