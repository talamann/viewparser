// LAUNCH THE CLI FROM HERE
import lexer from "./lexer.ts";
import fs from "node:fs"
import { parseTokensToNodes } from "./parser.ts";
const input = fs.readFileSync("test.html").toString();
console.log(lexer(input));
//console.log(createAST(lexer(input)));
console.log(parseTokensToNodes(lexer(input)));
//current issues:
//cant detect unopen tag - closing tag 
//cant detect missing tag closings like <div it says unclosed tag 
//implementation ideas
//1- if the first and last attributes of an opening tag match that means it is a properly closed tag