import Tooltip from 'reactstrap/lib/Tooltip'
import PopperContent from 'reactstrap/lib/PopperContent'

// reactstrap 9.2.x bug: PopperContent's default `transition` is copied from
// Fade.defaultProps, which no longer exists, so `transition.timeout` is undefined
// and React logs "Failed prop type: The prop `transition.timeout` is marked as required".
// Tooltip does not forward a `transition` prop, so patch the default instead.
const popper = PopperContent as unknown as { defaultProps: { transition: { timeout?: number } } }
const transition = popper.defaultProps.transition
popper.defaultProps.transition = { ...transition, timeout: transition.timeout ?? 150 }

export default Tooltip
