import { CarDetail } from "@/components/Store";


export function generateStaticParams(){return ['maruti-suzuki-baleno-zeta', 'maruti-suzuki-baleno-delta', 'hyundai-i20-sportz', 'hyundai-i20-magna', 'honda-wr-v-vx-mt', 'bmw-5-series-530d', 'bmw-5-series-520d'].map(slug=>({slug}))}
export default async function VehiclePage({params}:{params:Promise<{slug:string}>}){
  return <CarDetail slug={(await params).slug}/>;
}
