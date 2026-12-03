import {useEffect} from "react";
export default function ElevenLabsChat(){
 const agentId=import.meta.env.VITE_ELEVENLABS_AGENT_ID as string|undefined;
 useEffect(()=>{
  if(!agentId||document.querySelector('script[data-elevenlabs-widget]'))return;
  const script=document.createElement("script");script.src="https://elevenlabs.io/convai-widget/index.js";script.async=true;script.type="text/javascript";script.dataset.elevenlabsWidget="true";document.body.appendChild(script);
  return()=>{script.remove()};
 },[agentId]);
 if(!agentId)return null;
 return <div className="elevenlabs-widget"><elevenlabs-convai agent-id={agentId}></elevenlabs-convai></div>;
}
declare module "react" {namespace JSX {interface IntrinsicElements {"elevenlabs-convai":{ "agent-id":string }}}}
