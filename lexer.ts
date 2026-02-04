import { Token,TokenType } from "./Token.ts";
//build a lexer.
//col - figure out the lexer algorithm
// a lexer takes in chars and turns them into tokens
// for example < = tag_open , > tag close , \ = slash , letter = IDENT
function makeToken(type: string ,val: string | null,line: number,col: number){
     return new Token(type,val,line,col);
} //made this for readability, reading return new token all the time became very exhausting to my eyes
// Source - https://stackoverflow.com/a/3line567789
// Posted by filip, modified by community. See post 'Timeline' for change history
// Retrieved line0line6-0col-line0, License - CC BY-SA 3.0
// including the stackoverflow link so i can look back idk

function isLetter(c: string) {
  return c.toLowerCase() != c.toUpperCase();
}
function isAlphaNumOrDash(c: string) {
    return /[A-Za-z0-9-]/.test(c);
}



//lexer rules < means open tag, unquoted letters until whitespace
//2nd iteration is going to have CDATA support
function lexer(input : string){
    console.time("lex time");
    let state = null;
    let  tokens : Token[] = [];
    let  buffer : string[] = [];
    let  i = 0;
    let  line = 1;
    let  col = 0;

    while (i < input.length){
        let c = input[i]
        col++
        //<div class = "asdsadx">

        if (c == '<'){
        state = 'open';
        tokens.push(makeToken(TokenType.TAG_OPEN,null,line,col));
        i++;
        }
        else if(c == '\n'){
            line++;
            i++;
        }
        else if(c == '-'){
        tokens.push(makeToken(TokenType.DASH,null,line,col));
        i++;
        }

        else if (c == '>'){
        tokens.push(makeToken(TokenType.TAG_CLOSE,null,line,col));
        i++;
        }

        else if (c == '/'){
        tokens.push(makeToken(TokenType.SLASH,null,line,col));
        i++;
        }

        else if (c == '='){
        tokens.push(makeToken(TokenType.EQUALS,null,line,col));
        i++;
        }
        else if (c == '!'){
        tokens.push(makeToken(TokenType.DECLARE,null,line,col));
        i++;
        }
        else if (c === '"') {
            // Handle quoted values
            let start = i + 1;
            i++;
            while (i < input.length && input[i] !== '"') {
              i++;
            }
            let value = input.slice(start, i);
            tokens.push(makeToken(TokenType.VALUE, value, line, col));
            i++; // Skip closing quote
        } 
        else if (isLetter(c)){
        let start = i;
        while(isAlphaNumOrDash(c)){
            i++;
            c = input[i];
        }
        let ident = input.slice(start,i);
        tokens.push(makeToken(TokenType.IDENT,ident,line,col));
        }
        else{
            i++;
        }
        
        
        
    }    
    tokens.push(makeToken(TokenType.EOF,'EOF',line,col));
    console.timeEnd("lex time");
    return tokens;
}

export default lexer;