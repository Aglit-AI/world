// Line widths track the rendered pixel size. Draw only construction details
// on the garment, leaving the character silhouette to the world renderer.
export const garmentGLSL=`
float sewn(float d,float px){
  float w=max(.0035,.62*px);
  return 1.-smoothstep(w-.45*px,w+.55*px,abs(d));
}
float repeatBand(float v,float period){
  return abs(mod(v+.5*period,period)-.5*period);
}
// Local signed distances around the hardware, independent of the body edge.
// In linear light, follow the cool, dye-tinted shadow of World's Ink finish.
// Keep the source pigment visible even at the centre of a line.
vec3 seamTone(vec3 dye){
  return mix(dye,lkInk(dye),.84);
}
// Patterns share one cloth coordinate system. Fine repeats fade before aliasing.
vec3 textile(vec3 dye,vec3 trim,vec3 p,int motif,float strength){
  // Cut the sleeve across the grain so the motif wraps the upper arm.
  bool sleeve=abs(p.x)>.21 && p.y>1.18;
  vec2 uv=(sleeve?vec2(p.y+.54*p.z,abs(p.x)):vec2(p.x+.42*p.z,p.y))*11.;
  vec2 cell=abs(fract(uv)-.5);
  float pixel=max(fwidth(uv.x),fwidth(uv.y));
  float aa=max(.012,pixel*.55);
  float thread;
  if(motif==1){
    vec2 plaid=1.-smoothstep(vec2(.12),vec2(.12+aa),cell);
    thread=.36*(plaid.x+plaid.y)+.25*(1.-smoothstep(.02,.02+aa,min(cell.x,cell.y)));
  }else if(motif==2){
    thread=1.-smoothstep(.045,.045+aa,abs(cell.x+cell.y-.5));
  }else if(motif==3){
    thread=1.-smoothstep(.0,aa,min(cell.y-.065,abs(cell.y-.18)-.022));
  }else if(motif==4){
    thread=1.-smoothstep(.137,.137+aa,length(cell));
  }else if(motif==5){
    thread=1.-smoothstep(.027,.027+aa,repeatBand(uv.x,.5));
  }else{
    // Offset adjacent columns by half a repeat for a broken twill.
    float column=floor(uv.x*3.);
    float across=fract(uv.x*3.);
    float odd=mod(column,2.);
    float twill=uv.y*3.+mix(across,1.-across,odd)+odd*.5;
    float blur=min(.23,aa*2.);
    thread=.74*(1.-smoothstep(.11,.11+blur,repeatBand(twill,1.)));
  }
  float fade=1.-smoothstep(.085,motif==6?.18:motif==5?.26:.40,pixel);
  // Blend in perceived brightness. A pale thread on navy should stay
  // subordinate to the fasteners, even in high-contrast palettes.
  vec3 ground=sqrt(max(dye,vec3(0.)));
  vec3 yarn=sqrt(max(trim,vec3(0.)));
  float contrast=abs(lkLum(ground)-lkLum(yarn));
  vec3 fabric=mix(ground,yarn,strength*thread*fade/(1.+2.8*contrast));
  return fabric*fabric;
}
vec3 fastening(vec3 cloth,vec3 enamel,vec2 delta,float px){
  float r=clamp(max(.010,1.65*px),.010,.014);
  float d=length(delta);
  float aa=.48*px;
  float inner=max(.54*r,r-max(.0028,.64*px));
  float shade=1.-smoothstep(r-aa,r+aa,length(delta+vec2(-.0018,.003)));
  vec3 rim=seamTone(cloth);
  cloth=mix(cloth,cloth*.70,shade);
  cloth=mix(cloth,rim,1.-smoothstep(r-aa,r+aa,d));
  vec3 cap=mix(enamel,vec3(.61,.49,.32),.27);
  cap*=.55+.58*smoothstep(-inner,inner,delta.y-.36*delta.x);
  float glint=length(delta+vec2(.33,-.34)*inner);
  cap=mix(cap,vec3(1.,.96,.79),1.-smoothstep(.12*inner,.53*inner+aa,glint));
  return mix(cloth,cap,1.-smoothstep(inner-aa,inner+aa,d));
}
vec3 binding(vec3 cloth,vec3 dye,float d,float px){
  float width=max(.006,1.15*px);
  float aa=.48*px;
  cloth=mix(cloth,seamTone(cloth),1.-smoothstep(width-aa,width+aa,abs(d)));
  return mix(cloth,dye,.82*sewn(d,px));
}
// Preserve the existing painted texture on the original shirt meshes.
vec3 finishShirt(vec3 base,vec3 p,vec3 trim,float wrist,int style){
  float x=abs(p.x),y=p.y;
  float px=clamp(max(fwidth(p.x),fwidth(y)),.001,.014);
  if(x>.21 && y>1.18){
    float cuff=wrist-x;
    base=binding(base,trim,cuff-.065,px);
    if(style==15)base=binding(base,trim,cuff-.038,px);
    return base;
  }
  if(y>1.49)return base;
  bool front=p.z>0.;
  if(style==15){
    // Letter jacket, with a ribbed waistband, snaps and tilted pocket welts.
    if(front){
      base=mix(base,seamTone(base),sewn(x,px));
      if(y<1.41 && y>1.035)
        base=fastening(base,trim,vec2(p.x,mod(y-1.04,.066)-.033),px);
      if(y>1.092 && y<1.193)
        base=binding(base,trim,x-.077-.53*(y-1.092),px);
    }
    base=binding(base,trim,y-1.038,px);
  }else if(style==16 || style==17){
    // Leave the tie clear. Sew an offset breast pocket and lower buttons.
    if(front && y<1.185){
      base=mix(base,seamTone(base),sewn(x,px));
      base=fastening(base,trim,vec2(p.x,mod(y-1.115,.064)-.032),px);
    }
    if(front && p.x>.039){
      float pocket=max(abs(p.x-.085)-.038,abs(y-1.26)-.043);
      base=mix(base,seamTone(base),.8*sewn(pocket,px));
      if(pocket<0.)base=binding(base,trim,y-1.286,px);
    }
  }else if(style==18){
    // Hoodie pocket openings and short drawstrings.
    if(front){
      float welt=max(x-.126+max(0.,y-1.098)*.57,abs(y-1.135)-.068);
      base=mix(base,seamTone(base),.8*sewn(welt,px));
      if(y>1.28 && y<1.43)base=binding(base,trim,x-.034,px);
    }
  }else if(style==19 || style==20){
    // Knits retain their original neckline and a narrow ribbed border.
    base=binding(base,trim,y-1.062,px);
    if(style==19)base=binding(base,trim,y-1.09,px);
  }
  return base;
}
vec3 sewnTop(vec3 base,vec3 p,vec3 trim,vec3 lowerDye,float wrist,int style){
  float x=abs(p.x),y=p.y;
  float px=clamp(max(fwidth(p.x),fwidth(y)),.001,.014);
  vec3 thread=mix(base*.34,base*.46+vec3(.22,.175,.135),1.-smoothstep(.025,.14,lkLum(base)));
  bool arm=x>.21 && y>1.18;
  bool front=p.z>.0 && !arm;
  float cuff=wrist-x;
  float line=0.,banding=0.;
  vec2 stud=vec2(1.);
  // Model the overlap at the front opening with a raised lip and a
  // narrow contact shadow. Keep embroidery off the underlying shirt.
  bool opens=style==4 || style==6 || style==10 || style==12 || style==13;
  if(front && opens){
    float edge=p.x-.015;
    float shadow=1.-smoothstep(.001,.013+px,abs(edge-.004));
    float ridge=1.-smoothstep(.001,.007+px,abs(edge+.005));
    base=base*(1.-.36*shadow+.18*ridge)+vec3(.009,.008,.006)*ridge;
  }
  float placket=sewn(x,px);
  vec2 button=vec2(p.x,mod(y-1.15+.031,.062)-.031);
  if(style==1 || style==2){
    // Open lapels over an inset shirt, with a tie or a pair of festival bands.
    float fold=x-.028-.22*max(0.,y-1.23);
    if(front){
      base=mix(base,mix(base,vec3(.86,.78,.66),.55),1.-smoothstep(-px,px,fold));
      banding=1.-smoothstep(.015,.015+px,abs(fold-.014));
      line=max(sewn(fold-.036,px),sewn(fold+.005,px));
      if(style==1 && x<.063)line=max(line,sewn(y-1.215-.35*x,px));
    }
    if(arm)banding=sewn(cuff-.07,px)+sewn(cuff-.095,px);
    if(style==2 && y<1.04)banding=max(banding,step(.45,fract((p.x+y)*22.)));
  }else if(style==3){
    if(!arm && y<1.245)base=lowerDye;
    float lapel=abs(p.x-.86*(y-1.35));
    if(front && y>1.255)banding=1.-smoothstep(.017,.017+px,lapel);
    if(!arm)banding=max(banding,1.-smoothstep(.02,.02+px,abs(y-1.265)));
    if(front){
      float tie=p.x+.047;
      float bow=length(vec2(abs(tie)-.031,(y-1.266)*1.45));
      if(y<1.27 && y>1.04)banding=max(banding,1.-smoothstep(.012,.012+px,abs(abs(tie)-.15*(1.27-y))));
      banding=max(banding,1.-smoothstep(.029,.029+px,bow));
      line=max(line,sewn(bow-.033,px));
    }
  }else if(style==4){
    if(front){
      line=placket;
      float row=repeatBand(y-1.17,.062);
      if(x<.049 && y<1.445 && y>1.02)banding=.82*sewn(row,px);
      if(y<1.445 && y>1.02)stud=vec2(x-.046,mod(y-1.17+.031,.062)-.031);
    }
  }else if(style==5 || style==11){
    float panel=style==5?max(x-.033,1.235-y):max(x-.066,1.19-y+1.05*x);
    if(front){
      banding=sewn(panel,px)+sewn(panel-.018,px);
      if(panel<0.)line=placket;
      if(style==5 && y>1.235)stud=button;
    }
    if(!arm)banding=max(banding,sewn(y-.918,px)+sewn(y-.94,px));
  }else if(style==6 || style==12){
    // Four shirt pockets or a denim yoke with pointed pocket flaps.
    float row=style==6?min(abs(y-1.275),abs(y-1.111)):abs(y-1.277);
    float pocket=max(abs(x-.087)-.039,row-.041);
    if(front){
      base=mix(base,base*.87,1.-smoothstep(-px,px,pocket));
      float lip=style==12?y-1.29-.48*abs(x-.087):row-.022;
      if(abs(x-.087)<.041 && ((style==12 && abs(lip)<.035) || (style==6 && (y>1.275 || (y<1.18 && y>1.111))))){
        float drop=1.-smoothstep(.002,.017+px,abs(lip+.006));
        base*=1.-.42*drop+.16*(1.-smoothstep(.002,.009+px,abs(lip-.006)));
        base=mix(base,seamTone(base),sewn(lip,px));
      }
      base=mix(base,seamTone(base),sewn(pocket,px));
      line=max(placket,.72*sewn(pocket+.007,px));
      if(style==6)banding=sewn(x-.028,px)+sewn(x-.043,px);
      else{
        base=binding(base,trim,y-1.354,px);
        base=binding(base,trim,x-.021,px);
        if(abs(x-.087)<.04 && abs(lip)<.014)line=max(line,.74*sewn(lip-.006,px));
      }
      if(y>1.36){
        float collar=abs(x-.065+.38*(y-1.36))+.64*(1.46-y);
        line=max(line,sewn(collar-.063,px));
        if(collar<.063)base*=.74;
      }
      stud=button;
    }else if(!arm)line=sewn(y-1.335,px);
  }else if(style==7 || style==8){
    float v=style==7?y:y-.35*min(x,.22);
    float d=repeatBand(v-1.285,.105);
    float motif=abs(repeatBand(p.x,.085)+d-.042);
    if(style==7 || abs(v-1.285)<.094)
      banding=max(sewn(motif,px),sewn(d-.048,px));
  }else if(style==9){
    float v=arm?x:y;
    if(arm || y<1.36)banding=1.-smoothstep(.012,.012+px,repeatBand(v,.056));
  }else if(style==10){
    if(front){
      banding=sewn(x-.022,px);
      stud=button;
      if(x>.066)banding=max(banding,sewn(y-1.09-.28*x,px));
    }
  }else if(style==13){
    if(front){
      banding=sewn(x,px);
      if(y>1.075 && y<1.18)line=sewn(x-.074-.65*(y-1.075),px);
    }
    if(!arm && y<1.085)banding=sewn(y-1.068,px)+sewn(y-1.05,px);
  }else if(style==14 && front){
    // Ribbed button band, V inset and two inset pocket welts.
    float v=x-.012-.39*max(0.,y-1.235);
    float overlap=1.-smoothstep(.014,.023+px,abs(v-.005));
    vec3 rib=mix(base,trim,.39);
    if(v<0. && y>1.24)base=mix(vec3(.78,.82,.86),lowerDye,.17);
    base*=1.-.27*(1.-smoothstep(.0,.014+px,abs(v+.017)));
    base=mix(base,rib,overlap);
    line=.72*sewn(v-.022,px);
    if(y<1.24)stud=button;
    if(abs(x-.097)<.041){
      float welt=y-1.108-.32*(x-.097);
      base*=1.-.52*(1.-smoothstep(.002,.011+px,abs(welt-.01)));
      base=mix(base,rib,1.-smoothstep(.007,.011+px,abs(welt)));
    }
  }
  if(arm){
    if(style==14)base=mix(base,trim,.32*(1.-smoothstep(.061,.069,cuff)));
    base=binding(base,trim,cuff-.067,px);
    if(cuff<.058)banding=style==13?sewn(cuff-.033,px):style==12?.12:.58;
  }
  base=mix(base,thread,.59*min(1.,line));
  base=mix(base,trim,clamp(banding,0.,1.));
  return stud.x<.1 && y<1.45?fastening(base,trim,stud,px):base;
}
`;
