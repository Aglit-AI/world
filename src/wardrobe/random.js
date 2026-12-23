/* unique-names-generator 4.7.1, dist/index.modern.js, generator only.
MIT License

Copyright (c) 2018-2022 AndreaSonny <andreasonny83@gmail.com> (https://github.com/andreasonny83)

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
function a(){return a=Object.assign||function(a){for(var e=1;e<arguments.length;e++){var i=arguments[e];for(var n in i)Object.prototype.hasOwnProperty.call(i,n)&&(a[n]=i[n])}return a},a.apply(this,arguments)}const e=a=>{a=1831565813+(a|=0)|0;let e=Math.imul(a^a>>>15,1|a);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296};class i{constructor(a){this.dictionaries=void 0,this.length=void 0,this.separator=void 0,this.style=void 0,this.seed=void 0;const{length:e,separator:i,dictionaries:n,style:l,seed:r}=a;this.dictionaries=n,this.separator=i,this.length=e,this.style=l,this.seed=r}generate(){if(!this.dictionaries)throw new Error('Cannot find any dictionary. Please provide at least one, or leave the "dictionary" field empty in the config object');if(this.length<=0)throw new Error("Invalid length provided");if(this.length>this.dictionaries.length)throw new Error(`The length cannot be bigger than the number of dictionaries.\nLength provided: ${this.length}. Number of dictionaries provided: ${this.dictionaries.length}`);let a=this.seed;return this.dictionaries.slice(0,this.length).reduce((i,n)=>{let l;a?(l=(a=>{if("string"==typeof a){const i=a.split("").map(a=>a.charCodeAt(0)).reduce((a,e)=>a+e,1),n=Math.floor(Number(i));return e(n)}return e(a)})(a),a=4294967296*l):l=Math.random();let r=n[Math.floor(l*n.length)]||"";if("lowerCase"===this.style)r=r.toLowerCase();else if("capital"===this.style){const[a,...e]=r.split("");r=a.toUpperCase()+e.join("")}else"upperCase"===this.style&&(r=r.toUpperCase());return i?`${i}${this.separator}${r}`:`${r}`},"")}}const n={separator:"_",dictionaries:[]},l=e=>{const l=[...e&&e.dictionaries||n.dictionaries],r=a({},n,e,{length:e&&e.length||l.length,dictionaries:l});if(!e||!e.dictionaries||!e.dictionaries.length)throw new Error('A "dictionaries" array must be provided. This is a breaking change introduced starting from Unique Name Generator v4. Read more about the breaking change here: https://github.com/andreasonny83/unique-names-generator#migration-guide');return new i(r).generate()};

// Keep suggestions short enough to leave space for a collision number.
export function randomName() {
  return l({ separator: '', dictionaries: [
    ['Amber','Blue','Breezy','Bright','Cloud','Dawn','Dew','Dusk','Ember','Fern','Frost','Gold','Honey','Jade','Lake','Lucky','Maple','Mint','Moon','Moss','Night','Peach','Rain','River','Rose','Sky','Snow','Star','Sun','Swift','Wild','Wind'],
    ['Bear','Bee','Belle','Bloom','Brook','Cat','Cove','Cub','Dove','Drake','Finch','Fox','Gale','Glen','Hare','Hawk','Jay','Kite','Leaf','Lark','Lily','Lynx','Moth','Otter','Owl','Panda','Paw','Pine','Song','Spark','Wolf','Wren']
  ] });
}
