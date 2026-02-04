// Token.js

export const TokenType = {
  TAG_OPEN: "TAG_OPEN",
  TAG_CLOSE: "TAG_CLOSE",
  SLASH: "SLASH",
  IDENT: "IDENT",
  VALUE: "VALUE",
  STRING: "STRING",
  EQUALS: "EQUALS",
  DECLARE: "DECLARE",
  TEXT: "TEXT",
  EOF: "EOF",
  DASH: "DASH"
};

export class Token {
  type: string;
  value: string | null;
  line : number;
  col : number;

  constructor(type : string, value : string | null, line : number, col : number) {
    this.type = type;
    this.value = value ?? null;
    this.line = line;
    this.col = col;
  }
}
