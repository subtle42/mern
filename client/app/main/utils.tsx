import { InputProps } from "reactstrap"
import Input from "reactstrap/lib/Input"
import { myNotifActions } from "../../data/notifications/actions"
import { UseFormRegisterReturn } from "react-hook-form"

export const handleAsync = async(myFn: (...inputs) => void) => {
    return async(...inputs) => {
        try {
            myFn(...inputs)
        }
        catch(err: any) {
            myNotifActions.error(err.message || err)
        }
    }
}


export const hasErorrs = (errs:object) => Object.keys(errs).length > 0

type MyInputProps = {
    register: () => UseFormRegisterReturn<any>
} & InputProps


export const MyInput = ({register, ...args}: MyInputProps) => {
    const {ref, ...registerField} = register()
    return <Input innerRef={ref} {...registerField} {...args}></Input>
}