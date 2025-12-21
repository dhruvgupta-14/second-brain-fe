import { type ReactElement } from 'react'
interface ButtonProps{
  variant:"primary"|"secondary",
  text:string,
  startIcon?:ReactElement,
  onClick?:(e:any)=>void,
  disabled?:boolean
}
const variant={
  "primary":"bg-purple-500 text-white font-medium hover:bg-purple-600 active:bg-purple-700 disabled:bg-purple-300 disabled:cursor-not-allowed ",
  "secondary":"bg-purple-100 text-purple-400 font-medium hover:bg-purple-200 active:bg-purple-300 disabled:bg-purple-50 disabled:text-purple-300 disabled:cursor-not-allowed "
}
const defaultStyle="flex items-center justify-center gap-1 sm:gap-2 py-2 px-3 sm:py-3 sm:px-4 md:py-3 md:px-5 border rounded-md cursor-pointer transition-all duration-200 ease-in-out text-sm sm:text-base font-medium min-h-[40px] sm:min-h-[44px] w-full sm:w-auto max-w-full"
const Button = (props:ButtonProps) => {
  return (
    <div className='w-full sm:w-auto'>
      <button className={`${variant[props.variant]}${defaultStyle}`} onClick={props.onClick} disabled={props.disabled}>
      {props.startIcon && (
          <span className="hidden md:flex flex-shrink-0 w-5 h-5">
            {props.startIcon}
          </span>
        )}
       <span className="truncate">{props.text}</span>
    </button>
    </div>
  )
}

export default Button