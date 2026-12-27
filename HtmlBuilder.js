class HtmlBuilder{

    constructor(htmlSchema) {
        this.htmlSchema = htmlSchema; // Подгружаю схему
        this.html_config = htmlSchema.html_config;
        this.head_config = htmlSchema.head_config;
        this.body = htmlSchema.body;
    }

    createHtml(){
        console.log("html_config = ", this.html_config);
        const html_configHtml = this.createAttributeHtml(this.html_config);
        //Object.keys(this.html_config).map(key => this.createHtmlConfigHtml(key, this.html_config))

        const head_configHtml = Object.keys(this.head_config).map(key => this.createHeadConfigHtml(key, this.head_config))

        const bodyHtml = this.body.map(key => this.createBodyHtml(key))

        return `
        <!DOCTYPE html>
        <html ${html_configHtml}>
        <head>
        ${head_configHtml.join("\n")}
        </head>

        <body>
        ${bodyHtml.join("\n")}
        </body>

        </html>
        `

    }

    createAttributeHtml(attrs, exclude = [], objList = []){
        let res = ``;
        if (Array.isArray(attrs) ) { //|| typeof attrs === "object"
            console.log(attrs, " IsArray");
        }

        else {
            if (objList.length === 0){
                for (let k in attrs) {
                    if (exclude.includes(k)) continue;
                    res += `${k}= "${attrs[k]}" `;
                }
            }
            else if (!exclude.includes(attrs)) {
                res += `${attrs}= "${objList[attrs]}" `
            }
        }
        //res = `${attrs}= "${objList[attrs]}" `;
        
        return res
    }


    createHeadConfigHtml(key, objList) {
        let res = ``;

        ////console.log("key = ", key);

        switch (true) {
            case Array.isArray(objList[key]):
                let preres = objList[key].map(k => {
                    let rs = ``;
                    
                    ////console.log("k = ",k, "  key = ", key);

                    switch (true) {
                        case key.includes("meta"):
                            rs = `<meta ${this.createAttributeHtml(k)}/>`;
                            break;
                        case key.includes("link"):
                            rs = `<link ${this.createAttributeHtml(k)}/>`;
                            break;
                        case key.includes("base"):
                            rs = `<base ${this.createAttributeHtml(k)}/>`;
                            break;
                        case key.includes("script"):
                            rs = `<script ${this.createAttributeHtml(k, ["script" ?? ""])}> 
                            ${k.script ?? ""} 
                            </script>`;
                            break;
                        default:
                            rs = `<${key}> 
                            ${this.createAttributeHtml(k)}
                            </${key}>`;
                            break;
                    }

                    ////console.log("rs = ", rs);
                    return rs
                });

                res = preres.join("\n");
                break;
            case typeof objList[key] === "object":
                res = `<style>
                ${this.createStyleHtml(objList[key])}
                </style>`;
                break;
            default:
                res = `<${key}> 
                ${objList[key]} 
                </${key}>`
                break;
        }
        ////console.log("res = ", res)

        return res
    }

    createStyleHtml(key) {
        let preres = [];
        let res = ``;

        for (let i in key) {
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

    createBodyHtml(obj){
        const exclude = ["img", "br", "hr", "source", "track"];

        let res = ``;
        let preres = [];
        let el = "";

        for (let key in obj) {
            let middle = ``;
            switch(true) {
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
                    
                case key.includes("text"):
                    middle = `${obj[key]}`
                    preres.push(middle);
                    break;
                case key.includes("ins"):
                    middle = obj[key].map(k => this.createBodyHtml(k));
                    preres.push(middle.join("\n"));
                    break;
            }

        }
        
        preres.push(`</${obj[el] ?? ""}>`)
        res = preres.join("\n")

        return res
    }
    

}

const fs = require("fs");
const beautify = require("js-beautify").html;

const data = fs.readFileSync("./test_schema.json", "utf-8");
const schema = JSON.parse(data);

const html = new HtmlBuilder(schema);
const htmlResult = beautify(html.createHtml(), { indent_size: 4});

fs.writeFileSync("./index.html", htmlResult, "utf-8");

console.log("Файл создан");
