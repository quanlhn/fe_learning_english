import { Pipe, PipeTransform } from "@angular/core";
import { ProductType, DeviceTypeSGO_S, DeviceTypeName, DeviceTypeSGO_P, DeviceTypeSGO_PL, DeviceTypeSGF_P, DeviceTypeSGF_S, DeviceTypeSGS_P } from "../../screen/device-manage/device.config";

@Pipe({
    standalone: true,
    name: 'ConvertTypeDevice'
})
export class ConvertTypeDevicePipe implements PipeTransform {

    transform(value: number, productType: string) {

        if (productType === ProductType.SGO) {
            if (DeviceTypeSGO_S.includes(value)) {
                return DeviceTypeName.SGO_S;
            } else if (DeviceTypeSGO_P.includes(value)) {
                return DeviceTypeName.SGO_P;
            } else if (DeviceTypeSGO_PL.includes(value)) {
                return DeviceTypeName.SGO_PL;
            }
        } else if (productType === ProductType.SGF) {
            if (DeviceTypeSGF_P.includes(value)) {
                return DeviceTypeName.SGF_P;
            } else if (DeviceTypeSGF_S.includes(value)) {
                return DeviceTypeName.SGF_S;
            }
        } else if (productType === ProductType.SGS) {
            if (DeviceTypeSGS_P.includes(value)) {
                return DeviceTypeName.SGS_P;
            }
        }

        return "none";
    }
}