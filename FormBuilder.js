class FormBuilder{

    constructor(formTitle, formId, form_config, form_fields){
        this.formTitle = formTitle; //А тут хз, я не помню, что тут закладывал
        this.formId = formId;   //id формы (Можно переделать, как и переменную ниже)
        this.form_config = form_config; //Массив с настройками формы
        this.form_fields = form_fields; //Массив полей формы, прописанные в схеме
        this.idBlock = [];  //Массив существующих id 

    }

    createHtml(){
        const fieldHtml = this.form_fields.map(field => this.createFieldHtml(field));   // Создание html текста
        const Script = this.createScript(this.form_config.method);

        return  `
        <form id="${this.formId}" method="${this.form_config.method}" action="${this.form_config.action}">
            ${fieldHtml.join("\n")}
        </form>
        
        <script>
        ${Script}
        </script>
        `
        //В форме вставляет блоки кода, которые разделены div элементами
    }

    createFieldHtml(field){

        if (field.type == "select"){
            const fieldId =`${field.id ?? ("field-" + this.createId()) }`;  //Тут генериться id поля
            const optns = field.attribute.options.map(opt => this.createOption(opt, fieldId))   //А тут опции выпадающего списка
            const exclude = ["options"];    //Это чтобы при создании атрибутов опции не попали в обработчик
            ////console.log(field.type);

            return `<div class="${field.class ?? ""}"> 
            <label for="${fieldId}"> ${field.label} </label>
            <select id="${fieldId}" ${this.createAtributeHtml(field.attribute, fieldId, exclude)}>
            ${optns.join("\n")}
            </select>
            </div>` //Это общий вид блоков html кода
        }

        else if(field.type == "datalist"){
            const fieldId =`${field.id ?? ("field-" + this.createId()) }`;
            const optns = field.attribute.options.map(opt => this.createOption(opt, fieldId))
            ////console.log(field.type);

            return `<div class="${field.class ?? ""}"> 
            <datalist id="${fieldId}">
            ${optns.join("\n")}
            </datalist>
            </div>`
        }

        else if(field.type != "submit" && field.type != "button"){
            const fieldId =`${field.id ?? ("field-" + this.createId()) }`;
            ////console.log(field.type);

            return `<div class="${field.class ?? ""}"> 
            <label for="${fieldId}"> ${field.label ?? ""} </label>
            <input type="${field.type}" id="${fieldId}" ${this.createAtributeHtml(field.attribute, fieldId)}>
            </div>`
        }

        else if(field.type == "submit" | field.type == "button"){
            const fieldId =`${field.id ?? ("field-" + this.createId()) }`;
            const exclude = ["value"];
            ////console.log(field.type);

            return `<div class="${field.class ?? ""}"> 
            <label> ${field.label} </label>
            <button type="${field.type}" id="${fieldId}" ${this.createAtributeHtml(field.attribute, fieldId, exclude)}> ${field.attribute.value} </button>
            </div>`
        }

        else {
            return `<div class="${field.class ?? "form_group"}"> </div>`
        }
    }

    createAtributeHtml(attributes = [], fieldId, exclude = []){ //Тут создаются атрибуты полей
        let res = ``;

        for(const key in attributes){
            if (key != "text" && !(key in exclude)){
                res += `${key}="${attributes[key]}" `;
            }   //Перебирает атрибуты и их значения
        
        }
        const name = "name";
        if (!(name in attributes)) {
            ////console.log("name in attributes ")
            res += `name=${fieldId}`;   //Если названия поля нет, код подставляет вместо него id поля
        }
        return res
    }

    createOption(opt, fieldId){
        const optId = fieldId + `-${this.createId()}`;  //id опций привязан к id его поля

        return `<option  ${this.createAtributeHtml(opt, optId)}> ${opt.text ?? ""} </option>`   //Создает их по принципу атрибутов
    }

    createId (length = 5) {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let id = '';

        for (let i = 0; i < length; i++) {
            id += chars.charAt(Math.floor(Math.random() * chars.length));
        }   //Генерит первичный id
        
        while (this.idBlock.includes(id)) { //Если id есть в idBlock, то он перегенерируется до тех пор пока не найдется свободный id
            id = '';

            for (let i = 0; i < length; i++) {
                id += chars.charAt(Math.floor(Math.random() * chars.length));
                console.log(id, " ");
            }
            console.log(this.idBlock);
        }
        this.idBlock.push(id);  //Запихивает id в массив существующих
        
        return id
    }

    createScript (method) {   //Создание скрипта(Пока не доделан(Уже не помню че делает))
        if (method == "POST"){
            return `
            function serializeForm(formNode) {
                return new FormData(formNode)
            }

            const formBody = document.getElementById("${this.formId}")
            formBody.addEventListener('submit', handleFormSubmit)
                
            })
            async function handleFormSubmit (event) {
                event.preventDefault()
                
                const data = serializeForm(event.target)
                const response = await sendData(data)

                console.log(Array.from(data.entries()))
            }

            async function sendData(data) {
                return await fetch("${this.form_config.api}", {
                    method: "${this.form_config.method}",
                    body: data,
                })
            }
            `
        }
        else if (method == "GET") {
            
        }
        
        
    }







}




const fs = require("fs");

const data = fs.readFileSync('./schema.json', 'utf-8'); //читает файл схемы
const schema = JSON.parse(data);    //Парсит схему

const form = new FormBuilder('фвфыфыв', 'asdasdasd', schema.form_config, schema.form_fields)    //Создает новый класс, передавая в него переменные из схемы

console.log(form.createHtml());