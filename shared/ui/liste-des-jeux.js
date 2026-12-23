const GLG = {
  "mots":
    '<rect class="lw" x="5" y="20" width="26" height="30" rx="7"/><rect class="lgd" x="33" y="14" width="26" height="30" rx="7" transform="rotate(9 46 29)"/><text x="18" y="43" font-size="22" text-anchor="middle" class="ld ltx">M</text><g transform="rotate(9 46 29)"><text x="46" y="37" font-size="22" text-anchor="middle" class="ld ltx">T</text></g>',
  "croises":
    '<rect class="lw" x="7" y="7" width="50" height="50" rx="9"/><rect class="ld" x="24" y="7" width="16" height="16"/><rect class="ld" x="40" y="23" width="17" height="17"/><rect class="ld" x="7" y="40" width="17" height="17"/><path d="M24 23h16M24 40h16M7 23h17M40 7v16M24 40v17" stroke="rgba(0,0,0,.25)" stroke-width="2" fill="none"/><text x="15" y="35" font-size="14" text-anchor="middle" class="ld ltx">A</text><rect class="lgd" x="24" y="24" width="16" height="16"/><text x="32" y="37" font-size="13" text-anchor="middle" class="ld ltx">X</text>',
  "phrase":
    '<path class="lw" d="M10 12h44a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H34l-12 12v-12H10a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6z"/><circle class="ld" cx="20" cy="28" r="4"/><circle class="ld" cx="32" cy="28" r="4"/><circle class="lgd" cx="44" cy="28" r="4"/>',
  "tournade":
    '<g fill="none" stroke-linecap="round" stroke-width="6"><path class="lsw" d="M8 14h48"/><path class="lsw" d="M14 26h38" opacity=".85"/><path class="lsw" d="M20 38h26" opacity=".7"/><path class="lgs" d="M27 50h13"/></g>',
  "memo":
    '<g transform="rotate(-9 22 32)"><rect class="lw5" x="7" y="12" width="26" height="36" rx="6"/></g><text x="20" y="38" font-size="24" text-anchor="middle" class="lw ltx">?</text><g transform="rotate(8 44 34)"><rect class="lw" x="31" y="16" width="26" height="36" rx="6"/><path class="lgd" d="M44 25l3 6.5 7 .8-5.2 4.8 1.5 7-6.3-3.6-6.3 3.6 1.5-7-5.2-4.8 7-.8z" transform="translate(0 -1)"/></g>',
  "sudoku":
    '<rect class="lw" x="6" y="6" width="52" height="52" rx="9"/><path d="M23 6v52M41 6v52M6 23h52M6 41h52" stroke="rgba(0,0,0,.3)" stroke-width="2.5"/><text x="14.5" y="19" font-size="13" text-anchor="middle" class="ld ltx">5</text><text x="32" y="36" font-size="13" text-anchor="middle" class="ld ltx">9</text><text x="49.5" y="53" font-size="13" text-anchor="middle" class="ld ltx">3</text><rect class="lgd" x="23.5" y="41.5" width="17" height="16" rx="3" opacity=".9"/><text x="32" y="54" font-size="13" text-anchor="middle" class="ld ltx">7</text>',
  "caches":
    '<rect class="lw" x="5" y="9" width="54" height="46" rx="9"/><rect class="lgd" x="6" y="25" width="52" height="14" rx="7" transform="rotate(-18 32 32)" opacity=".95"/><text x="17" y="26" font-size="14" text-anchor="middle" class="ld ltx">M</text><text x="32" y="26" font-size="14" text-anchor="middle" class="ld ltx">O</text><text x="47" y="26" font-size="14" text-anchor="middle" class="ld ltx">T</text><text x="17" y="48" font-size="14" text-anchor="middle" class="ld ltx">S</text><text x="32" y="48" font-size="14" text-anchor="middle" class="ld ltx">E</text><text x="47" y="48" font-size="14" text-anchor="middle" class="ld ltx">U</text>',
  "maze":
    '<path class="lsw" d="M8 56V8h48v40H20V22h24v14" stroke-width="5"/><circle class="lgd" cx="32" cy="30" r="4.5"/>',
  "match3":
    '<svg x="10.5" y="10" width="13.5" height="13.5" viewBox="0 0 40 40"><g style="stroke:rgba(25, 10, 50, 0.55);stroke-width:9px;opacity:1;stroke-linejoin:round;stroke-linecap:round;"><path d="M20 36V21M20 27 11 18V9M20 22 29 14V6M11 18 5 14M29 14l6-4M20 22V11" style="stroke:rgba(25, 10, 50, 0.55);stroke-width:9px;opacity:1;stroke-linejoin:round;stroke-linecap:round;"></path></g><g style="stroke:rgb(227, 112, 106);stroke-width:5.6px;opacity:1;stroke-linejoin:round;stroke-linecap:round;"><path d="M20 36V21M20 27 11 18V9M20 22 29 14V6M11 18 5 14M29 14l6-4M20 22V11" style="stroke:rgb(227, 112, 106);stroke-width:5.6px;opacity:1;stroke-linejoin:round;stroke-linecap:round;"></path></g><g style="stroke:rgba(255, 255, 255, 0.55);stroke-width:1.8px;opacity:1;stroke-linejoin:miter;stroke-linecap:round;"><path d="M18.4 33V22M10.2 16V10" style="stroke:rgba(255, 255, 255, 0.55);stroke-width:1.8px;opacity:1;stroke-linejoin:miter;stroke-linecap:round;"></path></g></svg><svg x="25" y="10" width="13.5" height="13.5" viewBox="0 0 40 40"><path d="M20 35 7 22Q3 12 9.5 7.5Q15 4 20 6Q25 4 30.5 7.5Q37 12 33 22z" style="fill:rgb(169, 143, 224);stroke:rgba(25, 10, 50, 0.5);stroke-width:1.7px;opacity:1;stroke-linejoin:round;stroke-linecap:butt;"></path><path d="M15 34.4h10l-1.6 3.4h-6.8z" style="fill:rgb(169, 143, 224);stroke:rgba(25, 10, 50, 0.5);stroke-width:1.7px;opacity:1;stroke-linejoin:round;stroke-linecap:butt;"></path><g style="fill:rgb(0, 0, 0);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"><path d="M20 34 9.5 9M20 34 14.5 6.5M20 34V6M20 34l5.5-27.5M20 34 30.5 9" style="stroke:rgba(0, 0, 0, 0.2);stroke-width:1.3px;opacity:1;stroke-linejoin:miter;stroke-linecap:round;"></path></g><ellipse cx="14" cy="12" rx="6.5" ry="3.4" transform="rotate(-35 14 12)" style="fill:rgba(255, 255, 255, 0.75);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></ellipse></svg><svg x="39.5" y="10" width="13.5" height="13.5" viewBox="0 0 40 40"><circle cx="20" cy="20" r="15.5" style="fill:rgb(240, 193, 92);stroke:rgba(25, 10, 50, 0.5);stroke-width:1.7px;opacity:1;stroke-linejoin:round;stroke-linecap:butt;"></circle><circle cx="18" cy="18" r="11" fill="rgba(255,255,255,.3)" style="fill:rgba(255, 255, 255, 0.3);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="14.5" cy="13.5" r="4.4" fill="rgba(255,255,255,.9)" style="fill:rgba(255, 255, 255, 0.9);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><path d="M31 5l1.3 3.2 3.2 1.3-3.2 1.3L31 14l-1.3-3.2-3.2-1.3 3.2-1.3z" fill="#fff" style="fill:rgb(255, 255, 255);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></path></svg><svg x="10.5" y="24.5" width="13.5" height="13.5" viewBox="0 0 40 40"><polygon fill="rgba(25,10,50,.55)" stroke="rgba(25,10,50,.55)" stroke-width="8.6" stroke-linejoin="round" points="20.0,5.5 23.9,15.2 34.3,15.9 26.3,22.5 28.8,32.6 20.0,27.1 11.2,32.6 13.7,22.5 5.7,15.9 16.1,15.2" style="fill:rgba(25, 10, 50, 0.55);stroke:rgba(25, 10, 50, 0.55);stroke-width:8.6px;opacity:1;stroke-linejoin:round;stroke-linecap:butt;"></polygon><polygon style="fill:rgb(125, 185, 238);stroke:rgb(125, 185, 238);stroke-width:5.4px;opacity:1;stroke-linejoin:round;stroke-linecap:butt;" stroke-width="5.4" stroke-linejoin="round" points="20.0,5.5 23.9,15.2 34.3,15.9 26.3,22.5 28.8,32.6 20.0,27.1 11.2,32.6 13.7,22.5 5.7,15.9 16.1,15.2"></polygon><polygon fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.07)" stroke-width="2.4" stroke-linejoin="round" points="20.0,5.5 23.9,15.2 34.3,15.9 26.3,22.5 28.8,32.6 20.0,27.1 11.2,32.6 13.7,22.5 5.7,15.9 16.1,15.2" transform="translate(-.6 -1.2) scale(.97)" style="fill:rgba(255, 255, 255, 0.07);stroke:rgba(255, 255, 255, 0.07);stroke-width:2.4px;opacity:1;stroke-linejoin:round;stroke-linecap:butt;"></polygon><path d="M20.0 20.5 L20.0 7.3M20.0 20.5 L32.6 16.4M20.0 20.5 L27.8 31.2M20.0 20.5 L12.2 31.2M20.0 20.5 L7.4 16.4" fill="none" stroke="rgba(255,255,255,.42)" stroke-width="1.7" stroke-linecap="round" style="stroke:rgba(255, 255, 255, 0.42);stroke-width:1.7px;opacity:1;stroke-linejoin:miter;stroke-linecap:round;"></path><g fill="rgba(255,255,255,.8)" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"><circle cx="20.0" cy="13.7" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="20.0" cy="10.3" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="26.5" cy="18.4" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="29.7" cy="17.3" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="24.0" cy="26.0" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="26.0" cy="28.8" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="16.0" cy="26.0" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="14.0" cy="28.8" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="13.5" cy="18.4" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="10.3" cy="17.3" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="20" cy="20.5" r="2.8" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle></g></svg><svg x="25" y="24.5" width="13.5" height="13.5" viewBox="0 0 40 40"><polygon fill="rgba(25,10,50,.55)" stroke="rgba(25,10,50,.55)" stroke-width="8.6" stroke-linejoin="round" points="20.0,5.5 23.9,15.2 34.3,15.9 26.3,22.5 28.8,32.6 20.0,27.1 11.2,32.6 13.7,22.5 5.7,15.9 16.1,15.2" style="fill:rgba(25, 10, 50, 0.55);stroke:rgba(25, 10, 50, 0.55);stroke-width:8.6px;opacity:1;stroke-linejoin:round;stroke-linecap:butt;"></polygon><polygon style="fill:rgb(125, 185, 238);stroke:rgb(125, 185, 238);stroke-width:5.4px;opacity:1;stroke-linejoin:round;stroke-linecap:butt;" stroke-width="5.4" stroke-linejoin="round" points="20.0,5.5 23.9,15.2 34.3,15.9 26.3,22.5 28.8,32.6 20.0,27.1 11.2,32.6 13.7,22.5 5.7,15.9 16.1,15.2"></polygon><polygon fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.07)" stroke-width="2.4" stroke-linejoin="round" points="20.0,5.5 23.9,15.2 34.3,15.9 26.3,22.5 28.8,32.6 20.0,27.1 11.2,32.6 13.7,22.5 5.7,15.9 16.1,15.2" transform="translate(-.6 -1.2) scale(.97)" style="fill:rgba(255, 255, 255, 0.07);stroke:rgba(255, 255, 255, 0.07);stroke-width:2.4px;opacity:1;stroke-linejoin:round;stroke-linecap:butt;"></polygon><path d="M20.0 20.5 L20.0 7.3M20.0 20.5 L32.6 16.4M20.0 20.5 L27.8 31.2M20.0 20.5 L12.2 31.2M20.0 20.5 L7.4 16.4" fill="none" stroke="rgba(255,255,255,.42)" stroke-width="1.7" stroke-linecap="round" style="stroke:rgba(255, 255, 255, 0.42);stroke-width:1.7px;opacity:1;stroke-linejoin:miter;stroke-linecap:round;"></path><g fill="rgba(255,255,255,.8)" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"><circle cx="20.0" cy="13.7" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="20.0" cy="10.3" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="26.5" cy="18.4" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="29.7" cy="17.3" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="24.0" cy="26.0" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="26.0" cy="28.8" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="16.0" cy="26.0" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="14.0" cy="28.8" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="13.5" cy="18.4" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="10.3" cy="17.3" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="20" cy="20.5" r="2.8" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle></g></svg><svg x="39.5" y="24.5" width="13.5" height="13.5" viewBox="0 0 40 40"><polygon fill="rgba(25,10,50,.55)" stroke="rgba(25,10,50,.55)" stroke-width="8.6" stroke-linejoin="round" points="20.0,5.5 23.9,15.2 34.3,15.9 26.3,22.5 28.8,32.6 20.0,27.1 11.2,32.6 13.7,22.5 5.7,15.9 16.1,15.2" style="fill:rgba(25, 10, 50, 0.55);stroke:rgba(25, 10, 50, 0.55);stroke-width:8.6px;opacity:1;stroke-linejoin:round;stroke-linecap:butt;"></polygon><polygon style="fill:rgb(125, 185, 238);stroke:rgb(125, 185, 238);stroke-width:5.4px;opacity:1;stroke-linejoin:round;stroke-linecap:butt;" stroke-width="5.4" stroke-linejoin="round" points="20.0,5.5 23.9,15.2 34.3,15.9 26.3,22.5 28.8,32.6 20.0,27.1 11.2,32.6 13.7,22.5 5.7,15.9 16.1,15.2"></polygon><polygon fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.07)" stroke-width="2.4" stroke-linejoin="round" points="20.0,5.5 23.9,15.2 34.3,15.9 26.3,22.5 28.8,32.6 20.0,27.1 11.2,32.6 13.7,22.5 5.7,15.9 16.1,15.2" transform="translate(-.6 -1.2) scale(.97)" style="fill:rgba(255, 255, 255, 0.07);stroke:rgba(255, 255, 255, 0.07);stroke-width:2.4px;opacity:1;stroke-linejoin:round;stroke-linecap:butt;"></polygon><path d="M20.0 20.5 L20.0 7.3M20.0 20.5 L32.6 16.4M20.0 20.5 L27.8 31.2M20.0 20.5 L12.2 31.2M20.0 20.5 L7.4 16.4" fill="none" stroke="rgba(255,255,255,.42)" stroke-width="1.7" stroke-linecap="round" style="stroke:rgba(255, 255, 255, 0.42);stroke-width:1.7px;opacity:1;stroke-linejoin:miter;stroke-linecap:round;"></path><g fill="rgba(255,255,255,.8)" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"><circle cx="20.0" cy="13.7" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="20.0" cy="10.3" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="26.5" cy="18.4" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="29.7" cy="17.3" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="24.0" cy="26.0" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="26.0" cy="28.8" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="16.0" cy="26.0" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="14.0" cy="28.8" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="13.5" cy="18.4" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="10.3" cy="17.3" r="1.15" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="20" cy="20.5" r="2.8" style="fill:rgba(255, 255, 255, 0.8);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle></g></svg><svg x="10.5" y="39" width="13.5" height="13.5" viewBox="0 0 40 40"><circle cx="20" cy="20" r="15.5" style="fill:rgb(240, 193, 92);stroke:rgba(25, 10, 50, 0.5);stroke-width:1.7px;opacity:1;stroke-linejoin:round;stroke-linecap:butt;"></circle><circle cx="18" cy="18" r="11" fill="rgba(255,255,255,.3)" style="fill:rgba(255, 255, 255, 0.3);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><circle cx="14.5" cy="13.5" r="4.4" fill="rgba(255,255,255,.9)" style="fill:rgba(255, 255, 255, 0.9);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></circle><path d="M31 5l1.3 3.2 3.2 1.3-3.2 1.3L31 14l-1.3-3.2-3.2-1.3 3.2-1.3z" fill="#fff" style="fill:rgb(255, 255, 255);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></path></svg><svg x="25" y="39" width="13.5" height="13.5" viewBox="0 0 40 40"><g style="stroke:rgba(25, 10, 50, 0.55);stroke-width:9px;opacity:1;stroke-linejoin:round;stroke-linecap:round;"><path d="M20 36V21M20 27 11 18V9M20 22 29 14V6M11 18 5 14M29 14l6-4M20 22V11" style="stroke:rgba(25, 10, 50, 0.55);stroke-width:9px;opacity:1;stroke-linejoin:round;stroke-linecap:round;"></path></g><g style="stroke:rgb(227, 112, 106);stroke-width:5.6px;opacity:1;stroke-linejoin:round;stroke-linecap:round;"><path d="M20 36V21M20 27 11 18V9M20 22 29 14V6M11 18 5 14M29 14l6-4M20 22V11" style="stroke:rgb(227, 112, 106);stroke-width:5.6px;opacity:1;stroke-linejoin:round;stroke-linecap:round;"></path></g><g style="stroke:rgba(255, 255, 255, 0.55);stroke-width:1.8px;opacity:1;stroke-linejoin:miter;stroke-linecap:round;"><path d="M18.4 33V22M10.2 16V10" style="stroke:rgba(255, 255, 255, 0.55);stroke-width:1.8px;opacity:1;stroke-linejoin:miter;stroke-linecap:round;"></path></g></svg><svg x="39.5" y="39" width="13.5" height="13.5" viewBox="0 0 40 40"><path d="M20 35 7 22Q3 12 9.5 7.5Q15 4 20 6Q25 4 30.5 7.5Q37 12 33 22z" style="fill:rgb(169, 143, 224);stroke:rgba(25, 10, 50, 0.5);stroke-width:1.7px;opacity:1;stroke-linejoin:round;stroke-linecap:butt;"></path><path d="M15 34.4h10l-1.6 3.4h-6.8z" style="fill:rgb(169, 143, 224);stroke:rgba(25, 10, 50, 0.5);stroke-width:1.7px;opacity:1;stroke-linejoin:round;stroke-linecap:butt;"></path><g style="fill:rgb(0, 0, 0);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"><path d="M20 34 9.5 9M20 34 14.5 6.5M20 34V6M20 34l5.5-27.5M20 34 30.5 9" style="stroke:rgba(0, 0, 0, 0.2);stroke-width:1.3px;opacity:1;stroke-linejoin:miter;stroke-linecap:round;"></path></g><ellipse cx="14" cy="12" rx="6.5" ry="3.4" transform="rotate(-35 14 12)" style="fill:rgba(255, 255, 255, 0.75);stroke-width:1px;opacity:1;stroke-linejoin:miter;stroke-linecap:butt;"></ellipse></svg>',
  "demenage":
    '<path class="lw" d="M8 24l24-12 24 12v28L32 62 8 52z" transform="translate(0 -6)"/><path class="ld" d="M32 12v50M8 24l24 12 24-12" transform="translate(0 -6)" opacity=".3" stroke="#000" stroke-width="1"/><path class="lgd" d="M25 15l7 3.5 7-3.5v14l-7-3.5-7 3.5z" transform="translate(0 -3)"/>',
  "quiz":
    '<circle class="lw" cx="32" cy="32" r="26"/><text x="32" y="46" font-size="40" text-anchor="middle" class="ld ltx">?</text><circle class="lgd" cx="50" cy="14" r="7"/>',
  "cherche":
    '<circle cx="26" cy="26" r="17" fill="rgba(255,255,255,.25)" stroke="#fff" stroke-width="6"/><path class="lsw" d="M39 39l17 17" stroke-width="8"/><circle class="lgd" cx="20" cy="22" r="4.5"/><path class="lw" d="M25 31l4-4 4 4z" opacity=".9"/>',
  "blocs":
    '<rect class="lw" x="6" y="6" width="17" height="17" rx="4"/><rect class="lw" x="6" y="25" width="17" height="17" rx="4"/><rect class="lw" x="6" y="44" width="17" height="14" rx="4"/><rect class="lgd" x="25" y="44" width="17" height="14" rx="4"/><rect class="lw5" x="44" y="44" width="14" height="14" rx="4"/><rect class="lgd" x="44" y="25" width="14" height="17" rx="4"/>',
  "cuisine":
    '<path class="lw" d="M8 30a24 20 0 0 1 48 0z"/><rect class="lgd" x="6" y="33" width="52" height="6" rx="3"/><rect class="ld" x="8" y="40" width="48" height="8" rx="4"/><path class="lw" d="M8 51h48v1a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z"/><circle class="ld" cx="22" cy="22" r="2"/><circle class="ld" cx="34" cy="18" r="2"/><circle class="ld" cx="44" cy="23" r="2"/>',
  "flow":
    '<path class="lsw" d="M14 46c0-24 36-4 36-26" stroke-width="6"/><circle class="lw" cx="14" cy="48" r="8"/><circle class="lgd" cx="50" cy="16" r="8"/><circle class="lgd" cx="14" cy="14" r="6"/><circle class="lw" cx="50" cy="50" r="6"/>',
  "g2048":
    '<rect class="lw5" x="3" y="22" width="26" height="30" rx="8"/><rect class="lgd" x="22" y="12" width="38" height="38" rx="10"/><text x="41" y="39" font-size="17" text-anchor="middle" class="ld ltx">2048</text>',
  "tetris":
    '<rect class="lw" x="6" y="8" width="16" height="16" rx="4"/><rect class="lw" x="24" y="8" width="16" height="16" rx="4"/><rect class="lw" x="42" y="8" width="16" height="16" rx="4"/><rect class="lgd" x="24" y="26" width="16" height="16" rx="4"/><rect class="lw5" x="6" y="44" width="16" height="14" rx="4"/><rect class="lw5" x="24" y="44" width="16" height="14" rx="4"/><rect class="lw5" x="42" y="44" width="16" height="14" rx="4"/>',
  "brick":
    '<rect class="lw" x="5" y="8" width="17" height="10" rx="3"/><rect class="lgd" x="23.5" y="8" width="17" height="10" rx="3"/><rect class="lw" x="42" y="8" width="17" height="10" rx="3"/><rect class="lw5" x="14" y="20" width="17" height="10" rx="3"/><rect class="lw5" x="33" y="20" width="17" height="10" rx="3"/><circle class="lgd" cx="40" cy="42" r="5"/><rect class="lw" x="18" y="53" width="30" height="7" rx="3.5"/>',
  "planetes":
    '<ellipse cx="32" cy="20" rx="20" ry="5" fill="none" stroke="#ffd86b" stroke-width="3" transform="rotate(-14 32 20)" opacity=".9"/><circle class="lw" cx="32" cy="19" r="10"/><circle class="lw" cx="17" cy="44" r="10"/><path class="lgs" d="M17 34q1-5 5-6" fill="none" stroke-width="2.5" stroke-linecap="round"/><circle class="lgd" cx="46" cy="44" r="10"/><circle class="lw5" cx="46" cy="45" r="4"/>',
  "ricochets":
    '<ellipse class="lw" cx="16" cy="44" rx="12" ry="4"/><ellipse class="lw5" cx="36" cy="36" rx="8" ry="3"/><ellipse class="lgd" cx="50" cy="24" rx="8" ry="4.5"/>',
  "peche":
    '<path class="lw" d="M8 32c8-12 24-14 34-4l12-8v24l-12-8c-10 10-26 8-34-4z"/><circle class="ld" cx="18" cy="29" r="2.8"/><path class="lgd" d="M26 24c4 5 4 11 0 16" fill="none" stroke="#ffd86b" stroke-width="3" stroke-linecap="round"/><path class="lsw" d="M50 4v8" stroke-width="3"/>',
  "scrabble":
    '<rect class="lgd" x="8" y="8" width="48" height="48" rx="10"/><rect class="lw" x="12" y="12" width="40" height="40" rx="7"/><text x="30" y="42" font-size="28" text-anchor="middle" class="ld ltx">A</text><text x="46" y="48" font-size="9" text-anchor="middle" class="ld ltx">1</text>',
  "chess":
    '<circle class="lw" cx="32" cy="15" r="9"/><path class="lw" d="M25 25h14l3 15H22z"/><path class="lw" d="M18 42h28l3 8H15z"/><rect class="lgd" x="12" y="52" width="40" height="7" rx="3.5"/>',
  "hoho":
    '<g transform="rotate(-14 24 34)"><rect class="lw5" x="6" y="12" width="30" height="42" rx="6"/></g><g transform="rotate(10 40 32)"><rect class="lgd" x="24" y="10" width="32" height="44" rx="7"/><ellipse class="lw" cx="40" cy="32" rx="10" ry="15" transform="rotate(30 40 32)"/></g><text x="40" y="38" font-size="16" text-anchor="middle" class="ld ltx">H</text>',
  "solitaire":
    '<rect class="lw" x="10" y="5" width="44" height="54" rx="7"/><text x="32" y="42" font-size="38" text-anchor="middle" class="ld ltx">♠</text><text x="20" y="19" font-size="12" text-anchor="middle" class="ld ltx">A</text>',
  "colorie":
    '<path class="lw" d="M32 6C16 6 5 17 5 30c0 12 9 12 12 10 4-2 5 3 5 6 0 7 6 12 14 12 17 0 23-12 23-26C59 17 48 6 32 6z"/><circle class="lgd" cx="20" cy="22" r="5"/><circle class="ld" cx="33" cy="16" r="5"/><circle class="lw5" cx="46" cy="25" r="5"/><circle cx="43" cy="40" r="5" fill="#ff7aa8"/>',
  "medit":
    '<path class="lw" d="M32 8c8 8 10 20 0 30-10-10-8-22 0-30z"/><path class="lw5" d="M8 24c14 0 22 8 24 20C18 44 10 36 8 24zM56 24c-14 0-22 8-24 20 14 0 22-8 24-20z"/><path class="lgd" d="M10 52c14 8 30 8 44 0" fill="none" stroke="#ffd86b" stroke-width="4" stroke-linecap="round"/>',
  "billard":
    '<circle cx="30" cy="34" r="23" fill="rgba(0,0,0,.4)"/><circle class="lw" cx="30" cy="30" r="10"/><text x="30" y="35" font-size="13" text-anchor="middle" class="ld ltx">8</text><path d="M44 12l14-6" stroke="#ffd86b" stroke-width="5" stroke-linecap="round"/><circle cx="46" cy="48" r="7" fill="#fff"/>',
  "airhockey":
    '<circle class="lgd" cx="22" cy="22" r="15"/><circle class="lw" cx="22" cy="22" r="7"/><ellipse cx="46" cy="46" rx="11" ry="9" fill="rgba(0,0,0,.4)"/><ellipse class="lw" cx="46" cy="43" rx="11" ry="8"/>',
  "galac":
    '<path class="lw" d="M6 34c8-14 26-16 38-4l12-10v28L44 38C32 50 14 48 6 34z"/><circle class="ld" cx="17" cy="31" r="3"/><circle class="lgd" cx="50" cy="10" r="4"/><circle class="lw5" cx="40" cy="8" r="3"/><path class="lgd" d="M54 52l2 4 4.4.6-3.2 3 .8 4.4-4-2.2-4 2.2.8-4.4-3.2-3 4.4-.6z" transform="scale(.7) translate(-3 -8)"/>',
  "carcache":
    '<g transform="rotate(-12 26 34)"><rect class="lw5" x="6" y="10" width="30" height="42" rx="6"/></g><g transform="rotate(8 42 32)"><rect class="lw" x="26" y="10" width="30" height="44" rx="6"/></g><path class="lgd" d="M41 22c-8 0-11 7-11 13l11 4 11-4c0-6-3-13-11-13z"/><path d="M41 22v17M35 26l6 13M47 26l-6 13" stroke="rgba(0,0,0,.3)" stroke-width="2" fill="none"/>',
  "demineur":
    '<rect class="lw5" x="4" y="4" width="56" height="56" rx="10"/><circle class="ld" cx="30" cy="34" r="13"/><path d="M30 14v40M10 34h40M16 20l28 28M44 20L16 48" stroke="#1b1b2c" stroke-width="4" stroke-linecap="round" style="stroke:var(--b)"/><circle class="lw" cx="25" cy="29" r="3.5"/><path class="lgd" d="M46 8v14M46 8l9 4-9 4" />',
  "ana":
    '<rect class="lw" x="4" y="8" width="24" height="28" rx="7"/><text x="16" y="30" font-size="20" text-anchor="middle" class="ld ltx">A</text><rect class="lgd" x="36" y="28" width="24" height="28" rx="7"/><text x="48" y="50" font-size="20" text-anchor="middle" class="ld ltx">N</text><path class="lsw" d="M30 14h22v8M34 50H12v-8" stroke-width="4"/>',
  "wordle":
    '<rect class="lgd" x="5" y="20" width="16" height="24" rx="5"/><rect class="lw" x="24" y="20" width="16" height="24" rx="5"/><rect class="lw5" x="43" y="20" width="16" height="24" rx="5"/><text x="13" y="38" font-size="16" text-anchor="middle" class="ld ltx">W</text><text x="32" y="38" font-size="16" text-anchor="middle" class="ld ltx">O</text><text x="51" y="38" font-size="16" text-anchor="middle" class="lw ltx">R</text>',
};
const gLg = (e, c) =>
  GLG[e] ? `<svg class="${c}" viewBox="0 0 64 64" aria-hidden="true">${GLG[e]}</svg>` : "";
const gCv = (t) => {
  const g = GLG[t.id];
  if (!g) return "";
  return `<svg class="gpt" aria-hidden="true"><defs><pattern id="gp-${t.id}" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(-16)"><g transform="translate(4 4) scale(.5)">${g}</g></pattern></defs><rect width="100%" height="100%" fill="url(#gp-${t.id})"/></svg><span class="gsh" aria-hidden="true"></span><span class="gmd" aria-hidden="true"><svg viewBox="0 0 64 64">${g}</svg></span>`;
};
/* le joueur est sur l'accueil (liste des jeux), pas dans une partie ni une autre page : les fenêtres qui s'ouvrent
   toutes seules (visite de Noël, cadeaux) attendent ce moment (v2086, demandé) */
const surAccueil = () => null === cur && !!document.querySelector("#app .tile");
function home() {
  (nv("games"), (cur = null), (origin = "home"), (wdBuf = ""), (wdPop = -1), (wdLock = !1), (wdM = ""));
  const e = favs(),
    t = (t) => {
      const a = e.includes(t.id);
      return `<div class="tw"><button class="glass tile pt-${t.id}${xmPend(t.id) ? " xmo" : ""}" style="--a:${t.a};--b:${t.b}" data-a="open" data-v="${t.id}"><i>${gSv(t)}</i><em class="tha" aria-hidden="true">${gSv(t)}</em><b>${"scrabble" === t.id || "chess" === t.id || "hoho" === t.id || "airhockey" === t.id || "carcache" === t.id ? '<svg class="mp" viewBox="0 0 24 24" role="img" aria-label="Multijoueur"><circle cx="12" cy="8" r="3.2"/><circle cx="5" cy="9.6" r="2.3"/><circle cx="19" cy="9.6" r="2.3"/><path d="M6.2 19.5c0-3.3 2.6-5.4 5.8-5.4s5.8 2.1 5.8 5.4z"/><path d="M1.3 18.6c0-2.5 1.7-4.2 4.1-4.2.7 0 1.3.1 1.9.4-1 .9-1.7 2.2-1.9 3.8z"/><path d="M22.7 18.6c0-2.5-1.7-4.2-4.1-4.2-.7 0-1.3.1-1.9.4 1 .9 1.7 2.2 1.9 3.8z"/></svg>' : ""}${t.n}</b><small>${t.soon ? "Bientôt" : t.sp ? ("scrabble" === t.id ? scrTile() : "chess" === t.id ? "" : "hoho" === t.id ? unTile() : t.sp) : ""}</small></button>${t.soon ? "" : `<button class="fv ${a ? "on" : ""}" data-a="fav" data-v="${t.id}" aria-pressed="${a}" aria-label="${a ? "Retirer " + t.n + " des favoris" : "Ajouter " + t.n + " aux favoris"}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg></button>`}</div>`;
    },
    XH = sxOn(),
    a = gOrd(
      GD.filter(
        (e) =>
          !["hoho", "carcache", "solitaire"]
            .concat(
              window.WLG || [],
              window.BLG || [],
              window.ARG || [],
              window.SGL || [],
              window.SJL || [],
              window.RFG || [],
            )
            .includes(e.id) &&
          !gHid(e.id) &&
          (!XH || xmG(e)),
      ),
    ),
    s = a.filter((t) => !t.soon && e.includes(t.id)),
    n = a.filter((e) => !s.includes(e));
  const rcH = recentCards();
  ((app.innerHTML = `<header class="top"><h1>Calmos</h1>${"function" == typeof ntBell ? ntBell() : ""}<div class="hrt"><button class="rmkb" data-a="rmCode" aria-label="Entrer un code multijoueur">🔑 Code</button><div class="chip" title="Bulles">🫧 ${FLX()}</div></div></header>${xmBtn()}${window.zjRangee ? zjRangee() : window.ctBouton ? ctBouton() : ""}${wdBlock()}${rcH}${s.length ? `<h2 class="s shr"><span>Favoris</span>${!rcH && window.mpLink ? mpLink() : ""}</h2><div class="grid fgrid">${s.map(t).join("")}</div>` : `<h2 class="s shr"><span>${XH ? "Veillée de Noël" : "Choisis ta veillée"}</span>${!rcH && window.mpLink ? mpLink() : ""}</h2>`}${gSecs(n, t)}<button class="gordb" data-a="gOrd"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4"/></svg>Modifier l’ordre des jeux</button>`),
    XH || (gLockTiles(), gUnlockCheck()));
}
const xmG = (e) =>
  !e.soon &&
  !(e.id === "caches" && caOn()) &&
  [
    "flow",
    "nono",
    "quiz",
    "jeuxmots",
    "jeuxblocs",
    "jeuxrefl",
    "sallejeux",
    "jeuxsociete",
    "cartes",
    "blocs",
    "g2048",
    "tetris",
    "brick",
    "planetes",
    "mots",
    "croises",
    "phrase",
    "tournade",
    "maze",
    "memo",
    "sudoku",
    "caches",
    "match3",
    "demenage",
    "cherche",
    "galac",
    "recif",
    "bulles",
    "sallearcade",
    "garde",
    "peche",
    "neige",
  ].includes(e.id);
const xmBtn = () => {
  if (!xmasOn()) return "";
  const o = sxOn(),
    k = sxOk(styRead());
  return k
    ? `<button class="xmtg${o ? " on" : ""}" data-a="xmTog"><span aria-hidden="true">🎄</span><b>${o ? "Mode Noël · revenir au normal" : "Passer en mode Noël"}</b></button>`
    : `<div class="xmtg lk"><span aria-hidden="true">🔒</span><b>Mode Noël dès l’étape 10 du voyage</b></div>`;
};
setTimeout(
  () =>
    Object.assign(act, {
      xmTog: () => {
        sxOn() || xmSnap();
        st.set("sty:s", sxOn() ? "main" : "xm");
        try {
          skyChap();
        } catch (e) {}
        $("#stg") ? dayScreen() : home();
      },
    }),
  0,
);
// Rangée des genres (« Catégories », « Autres jeux »…) retirée de la barre de navigation (v1724, demande de l'utilisateur).
function gNavSync() {
  const n = document.getElementById("nav");
  if (!n) return;
  document.querySelectorAll("#navcw").forEach((w) => w.remove());
  n.classList.remove("hasc");
}
setTimeout(function g() {
  const a = document.getElementById("app");
  if (!a) return setTimeout(g, 50);
  new MutationObserver(gNavSync).observe(a, { childList: !0 });
  gNavSync();
}, 0);
function gCatEnd(n) {
  const w = n && n.parentNode;
  w &&
    w.classList &&
    (w.classList.toggle("end", n.scrollLeft + n.clientWidth >= n.scrollWidth - 4),
    w.classList.toggle("beg", n.scrollLeft > 4));
}
function gCatOn() {
  if (window.__gcLock > Date.now()) return;
  gCatEnd(document.querySelector(".gcats"));
  const n = document.querySelector(".gcats");
  if (!n) return;
  let k = "";
  document.querySelectorAll(".gcs").forEach((e) => {
    e.getBoundingClientRect().top <= 140 && (k = e.id.slice(3));
  });
  n.querySelectorAll("button").forEach((b) => {
    const o = b.dataset.v === k;
    if (o !== b.classList.contains("on")) {
      b.classList.toggle("on", o);
      o &&
        (() => {
          const r = b.getBoundingClientRect(),
            c = n.getBoundingClientRect();
          r.left < c.left + 24
            ? (n.scrollLeft -= c.left + 24 - r.left)
            : r.right > c.right - 24 && (n.scrollLeft += r.right - c.right + 24);
        })();
    }
  });
}
window.__gco ||
  ((window.__gco = 1),
  addEventListener(
    "scroll",
    () => {
      window.__gcr ||
        (window.__gcr = requestAnimationFrame(() => {
          window.__gcr = 0;
          gCatOn();
        }));
    },
    { passive: !0 },
  ));
function gSecs(e, t) {
  if (!e.length) return "";
  const a = [...GCAT, ["autr", "Autres jeux", []]]
    .map((t) => ({ k: t[0], n: t[1], L: e.filter((e) => gCatOf(e.id) === t[0]) }))
    .filter((e) => e.L.length);
  window.GCK = a.map((e) => e.k).join();
  window.GCH = `<div id="navcw"><div class="gcats" role="navigation" aria-label="Genres de jeux" onscroll="gCatEnd(this)">${a.map((e) => `<button data-a="gCat" data-v="${e.k}">${e.n}</button>`).join("")}</div><i class="gcx gcl" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></i><i class="gcx" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></i></div>`;
  return (
    '<i id="gcmark" hidden></i>' +
    a
      .map(
        (e) =>
          `<h2 class="s gcs" id="gc-${e.k}"><span>${e.n}</span><small>${e.L.length}</small></h2><div class="grid">${e.L.map(t).join("")}</div>`,
      )
      .join("")
  );
}
const HBI = (e) =>
  `<svg class="hbi" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/></svg><span>${e} 🫧</span>`;
function gOrd(e) {
  const t = st.get("g:ord", []),
    a = t.length ? t : GUNL,
    s = (t) => {
      const s = a.indexOf(t.id);
      return s < 0 ? 1e3 + e.indexOf(t) : s;
    };
  return e.slice().sort((e, t) => s(e) - s(t));
}
function gOrdDraw() {
  const e = gOrd(
      GD.filter(
        (e) =>
          !e.soon &&
          !["hoho", "carcache", "solitaire"]
            .concat(
              window.WLG || [],
              window.BLG || [],
              window.ARG || [],
              window.SGL || [],
              window.SJL || [],
              window.RFG || [],
            )
            .includes(e.id) &&
          !gHid0(e.id),
      ),
    ),
    t = $("#gordo .gorl");
  if (!t) return;
  const a = st.get("g:hide", []);
  t.innerHTML = e
    .map((t, s) => {
      const n = a.includes(t.id);
      return `<li class="${n ? "ghid" : ""}" style="--a:${t.a};--b:${t.b}"><i>${gSv(t)}</i><b>${esc(t.n)}</b><button class="ghd" data-a="gHide" data-v="${t.id}" aria-pressed="${n}" aria-label="${n ? "Afficher" : "Masquer"} ${esc(t.n)}"><svg viewBox="0 0 24 24" aria-hidden="true">${n ? '<path d="M3 3l18 18M10.6 6.2A10 10 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-3.2 3.6M6.4 8.4C4.4 10 3 12 3 12s4 6 9 6a9 9 0 0 0 3.5-.7"/>' : '<path d="M3 12s4-6 9-6 9 6 9 6-4 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.6"/>'}</svg></button><button data-a="gMv" data-v="${t.id}:-1" aria-label="Monter ${esc(t.n)}"${s ? "" : " disabled"}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button><button data-a="gMv" data-v="${t.id}:1" aria-label="Descendre ${esc(t.n)}"${s < e.length - 1 ? "" : " disabled"}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></li>`;
    })
    .join("");
}
setTimeout(() =>
  Object.assign(act, {
    gOrd: () => {
      const e = $("#gordo");
      e && e.remove();
      const t = document.createElement("div");
      ((t.className = "sfr"),
        (t.id = "gordo"),
        t.setAttribute("role", "dialog"),
        t.setAttribute("aria-modal", "true"),
        t.setAttribute("aria-label", "Ordre des jeux"),
        (t.innerHTML =
          '<div class="glass sfc gorc"><h2 style="margin:0 0 4px">Ordre des jeux</h2><p class="note" style="margin:0 0 10px">Monte ou descends chaque jeu avec les flèches. L’œil permet de masquer un jeu de la page des jeux.</p><ol class="gorl"></ol><div class="chrow"><button class="btn" data-a="gOrdX">Terminé</button><button class="btn alt" data-a="gOrdR">Ordre d’origine</button></div></div>'),
        document.body.appendChild(t),
        gOrdDraw());
    },
    gMv: (e) => {
      const [t, a] = e.split(":"),
        s = gOrd(
          GD.filter(
            (e) =>
              !e.soon &&
              !["hoho", "carcache", "solitaire"]
                .concat(
                  window.WLG || [],
                  window.BLG || [],
                  window.ARG || [],
                  window.SGL || [],
                  window.SJL || [],
                  window.RFG || [],
                )
                .includes(e.id) &&
              !gHid0(e.id),
          ),
        ).map((e) => e.id),
        n = s.indexOf(t),
        o = n + +a;
      if (n < 0 || o < 0 || o >= s.length) return;
      (([s[n], s[o]] = [s[o], s[n]]), st.set("g:ord", s), gOrdDraw());
      const i = $(`#gordo [data-v="${t}:${a}"]`);
      if ((i && !i.disabled && i.focus(), null === cur && "function" == typeof home)) {
        const e = scrollY;
        (home(), scrollTo(0, e));
      }
    },
    gHideQ: (e) => {
      const t = st.get("g:hide", []);
      (t.includes(e) || t.push(e), st.set("g:hide", t));
      const a = GD.find((t) => t.id === e),
        s = scrollY;
      (home(),
        scrollTo(0, s),
        gToast("« " + (a ? a.n : "Jeu") + " » masqué · réaffiche-le dans « Modifier l’ordre des jeux »"));
    },
    gHide: (e) => {
      const t = st.get("g:hide", []),
        a = t.indexOf(e);
      (a < 0 ? t.push(e) : t.splice(a, 1), st.set("g:hide", t), gOrdDraw());
      const s = $(`#gordo [data-a=gHide][data-v="${e}"]`);
      if ((s && s.focus(), null === cur && "function" == typeof home)) {
        const e = scrollY;
        (home(), scrollTo(0, e));
      }
    },
    gOrdR: () => {
      if ((st.set("g:ord", []), gOrdDraw(), null === cur && "function" == typeof home)) {
        const e = scrollY;
        (home(), scrollTo(0, e));
      }
    },
    gOrdX: () => {
      const e = $("#gordo");
      e && e.remove();
    },
  }),
);
