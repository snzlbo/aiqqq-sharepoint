import LogoImage from '../../assets/images/Logo.svg'

const Logo = () => {
    return (
        <img
            src={LogoImage.src}
            width={LogoImage.width}
            height={LogoImage.height}
            alt="AIQQQ FLASH"
        />
    )
}

export default Logo
