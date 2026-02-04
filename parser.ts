
import { Token } from "./Token.ts";
class Node{
  type: string;
  name: string | null;
  value : string | null;
  loc: {line:number,col:number}
  beingProcessed:boolean;
  attributes: Record<string, string | null>;
  constructor(type:string, name:string | null,attributes:Record<string, string | null>,loc: {line:number,col:number},beingProcessed:boolean,value:string | null){
    this.type = type;
    this.name = name;
    this.attributes = attributes;
    this.loc = loc;
    this.beingProcessed = beingProcessed;
    this.value = null;
  }

}

export function parseTokensToNodes(tokens: Token[]) {
  const nodes: Array<Node> = [];
  const stack: Array<Node> = [];
  const selfClosing = new Set([
    "area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr","path"
  ]);
  const stackUnopened: Array<Node> = [];

  let i = 0;
  while (i < tokens.length) {
    const t = tokens[i];

    if (t.type === 'TAG_OPEN') {
      const next = tokens[i + 1];
      // closing tag: < / name >
      if (next && next.type === 'SLASH') {
        const nameToken = tokens[i + 2];
        const tagName = nameToken?.value ?? null
        const loc = { line: nameToken?.line ?? t.line, col: nameToken?.col ?? t.col };
        const node = new Node('ClosingTag', tagName ?? '', {}, loc, false,'')
        nodes.push(node);
        // find the nearest matching open tag (search from top) and mark it processed //track both open and closing tags 
        if (tagName && stack.length) {
          let found = -1;
          for (let s = stack.length - 1; s >= 0; s--) {
            if (stack[s].name === tagName && !stack[s].beingProcessed) {
              found = s;
              break;
            }
          }
          if (found !== -1) {     
            stack[found].beingProcessed = true;
            if (stack[found]) stack[found].beingProcessed = true;
            stack.splice(found, 1);
          }else{
            stackUnopened.push(node);
          }
        }
        // advance until TAG_CLOSE
        while (i < tokens.length && tokens[i].type !== 'TAG_CLOSE') i++;
        i++;
        continue;
      }

      // opening tag
      const nameToken = tokens[i + 1];
      const tagName = nameToken?.value ?? null;
      const loc = { line: nameToken?.line ?? t.line, col: nameToken?.col ?? t.col };
      const attributes: Record<string, string | null> = {};

      // walk forward to collect attributes until TAG_CLOSE
      i += 2; // move past TAG_OPEN and tag name
      while (i < tokens.length && tokens[i].type !== 'TAG_CLOSE') {
        const tok = tokens[i];
        if (tok.type === 'IDENT') {
          const attrName = tok.value ?? null;
          // if next is EQUALS and then VALUE
          if (tokens[i + 1] && tokens[i + 1].type === 'EQUALS' && tokens[i + 2] && tokens[i + 2].type === 'VALUE') {
            attributes[attrName as string] = tokens[i + 2].value;
            i += 3;
            continue;
          } else {
            // boolean attribute or bare identifier
            attributes[attrName as string] = null;
            i++;
            continue;
          }
        }
        i++;
      }

    
      const tagNode = new Node('Tag', tagName ?? '', attributes, loc, false ,'');
      nodes.push(tagNode);
      if (tagName && !selfClosing.has(tagName)) { //opening tag check must happen,
        stack.push(tagNode);
        
      }

      if (tokens[i] && tokens[i].type === 'TAG_CLOSE') i++;
      continue;
    }

    if (t.type === 'IDENT' || t.type === 'VALUE') {
      const parts: string[] = [];
      const firstTok = tokens[i];
      while (i < tokens.length && (tokens[i].type === 'IDENT' || tokens[i].type === 'VALUE')) {
        parts.push(tokens[i].value ?? '');
        i++;
      }
      const text = parts.join(' ').trim();
      if (text.length) nodes.push(new Node('Value','',{}, { line: firstTok.line, col: firstTok.col },false,text));
      continue;
    }

    // otherwise advance
    i++;
  }
  //remember to remove beingProcessed from the end result
  return { nodes, unclosed: stack.slice(),unopened:stackUnopened.slice() };
}
export function createAST(){

}



// let n = text.match(/<(.*?)>/); A(.*?)B 
//A → where it starts
//( ) → what you want
//.*? → “anything, but stop early”
//B → where it ends
//First function , determine if there is an unclosed tag in the text, now return the missing tags with line numbers


// [
//   '<!DOCTYPE html>',
//   '<html>',
//   '<body>',
//   '<h1>',
//   '</h1>',
//   '<br>',
//   '<p>',
//   '</p>',
//   '</body>',
//   '</html>'
// ]
//A(.*?)BS

