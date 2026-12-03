export type Profile={uid:string;fullName:string;studentId:string;email:string;department:string;phone?:string;role:'student'|'admin';active:boolean;createdAt?:any};
export type Attendance={id:string;studentUid:string;dateKey:string;checkInAt:any;checkOutAt?:any;durationMinutes?:number;status:'active'|'complete'|'incomplete';checkInLocation?:Geo;checkOutLocation?:Geo};
export type Geo={latitude:number;longitude:number;accuracy:number};
export type Settings={collegeName:string;latitude:number;longitude:number;allowedRadiusMetres:number;maxGpsAccuracyMetres:number;locationRestrictionEnabled:boolean;timezone:string};
