import { Pipe, PipeTransform } from "@angular/core";
@Pipe({name:'noSpace'})
export class NOSpace implements PipeTransform{
    transform(value: string | null | undefined): string {
        return value ? value.replaceAll(' ', '') : ''; //replace space with empty string
    }

}
