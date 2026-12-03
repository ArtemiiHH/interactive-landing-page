import React, { useEffect, useRef } from 'react';

// Ribbon Glow — Originkit. Adapted for this React + Vite page.
const vertex = `#version 300 es
const vec2 P[3] = vec2[3](vec2(-1.,-1.),vec2(3.,-1.),vec2(-1.,3.));
void main(){gl_Position=vec4(P[gl_VertexID],0.,1.);}`;
const fragment = `#version 300 es
precision highp float;
uniform vec2 uRes, uMouse, uVel;
uniform float uTime, uOn;
out vec4 o;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){
 vec2 pos=(gl_FragCoord.xy-.5*uRes)/uRes.y;
 vec2 d=pos-uMouse;
 float w=uOn*exp(-dot(d,d)/(.35*.35));
 if(w>1e-4) pos=uMouse+rot(w*1.25)*d*(1.-.3*min(w,1.))-uVel*min(w,1.)*.18;
 pos=rot(-3.14159265)*pos;
 float t=uTime*.49+12.;
 float breath=(-sin(uTime*.735)+sin(uTime*.49+1.))*.25+.5;
 vec2 u=rot(.6)*((pos-vec2(-.62,.24))*(1.05-breath*.085));
 mat2 fold=mat2(cos(2.13),sin(2.13),-.963,cos(2.13));
 vec3 col=vec3(0.);
 for(float i=1.;i<=84.;i+=1.){
  u.x-=sin(u.y*.42+t+i*.007)*.13;
  u.y-=sin(u.x*2.4-t+i*.02)*.027;
  u=fold*u*.953;
  vec2 q=(u-vec2(.36+breath*.1,0.))*vec2(2.1,.17);
  float g=.0021/(dot(q,q)+.0019)*(.25+breath*.4);
  float r=length(u);
  float k=sin(i*.16+t*1.2+r*2.)*.5+.5;
  col+=g*mix(vec3(.184,.827,.949),vec3(.482,.38,1.),k)*(.62+.5*k)*exp2(-r*.37);
 }
 vec3 x=max(col*.95,0.);
 col=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);
 col=pow(clamp(col,0.,1.),vec3(.85,.92,.98));
 col*=1.-smoothstep(.5,1.6,length(pos))*.07;
 vec3 bg=vec3(0.);
 o=vec4(bg+col*(1.-bg),1.);
}`;

function program(gl) {
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Ribbon Glow shader:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };
  const vs = compile(gl.VERTEX_SHADER, vertex);
  const fs = compile(gl.FRAGMENT_SHADER, fragment);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const result = gl.createProgram();
  gl.attachShader(result, vs); gl.attachShader(result, fs); gl.linkProgram(result);
  gl.deleteShader(vs); gl.deleteShader(fs);
  if (!gl.getProgramParameter(result, gl.LINK_STATUS)) {
    console.error('Ribbon Glow program:', gl.getProgramInfoLog(result));
    gl.deleteProgram(result);
    return null;
  }
  return result;
}

export default function RibbonGlow() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, preserveDrawingBuffer: true });
    if (!gl) return;
    const shader = program(gl);
    if (!shader) return;
    canvas.dataset.ready = 'true';
    const contextLost = event => { event.preventDefault(); delete canvas.dataset.ready; };
    canvas.addEventListener('webglcontextlost', contextLost);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const uniforms = Object.fromEntries(['uRes', 'uMouse', 'uVel', 'uTime', 'uOn'].map(name => [name, gl.getUniformLocation(shader, name)]));
    const root = canvas.parentElement;
    const pointer = { x: 0, y: 0, inside: false };
    const move = event => {
      const rect = root.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
    };
    const leave = () => { pointer.inside = false; };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('blur', leave);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf, last = 0, time = 0, x = 0, y = 0, vx = 0, vy = 0, on = 0;
    const render = now => {
      const dt = last ? Math.min((now - last) / 1000, .05) : 0;
      last = now;
      if (!reducedMotion.matches) time += dt;
      const width = root.clientWidth || 1, height = root.clientHeight || 1;
      // Render at half resolution, as in the original field pass.
      const scale = Math.min(window.devicePixelRatio || 1, 2) / 2;
      const bw = Math.max(1, Math.round(width * scale)), bh = Math.max(1, Math.round(height * scale));
      if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
      if (pointer.inside && on < .02) { x = pointer.x; y = pointer.y; }
      on += ((pointer.inside && !reducedMotion.matches ? 1 : 0) - on) * (1 - Math.exp(-dt * 5));
      const k = 1 - Math.exp(-dt * 16);
      const nx = x + (pointer.x - x) * k, ny = y + (pointer.y - y) * k;
      if (dt) { const kv = 1 - Math.exp(-dt * 8); vx += ((nx - x) / dt - vx) * kv; vy += ((ny - y) / dt - vy) * kv; }
      x = nx; y = ny;
      const length = Math.hypot(vx, vy) / height, cap = length > 3 ? 3 / length : 1;
      gl.viewport(0, 0, bw, bh); gl.useProgram(shader);
      gl.uniform2f(uniforms.uRes, bw, bh);
      gl.uniform2f(uniforms.uMouse, (x - width / 2) / height, (height / 2 - y) / height);
      gl.uniform2f(uniforms.uVel, vx / height * cap, -vy / height * cap);
      gl.uniform1f(uniforms.uTime, time); gl.uniform1f(uniforms.uOn, on);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => { canvas.removeEventListener('webglcontextlost', contextLost); delete canvas.dataset.ready; cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); window.removeEventListener('blur', leave); gl.deleteVertexArray(vao); gl.deleteProgram(shader); };
  }, []);
  return <canvas ref={canvasRef} className="ribbon-glow" aria-hidden="true" />;
}
