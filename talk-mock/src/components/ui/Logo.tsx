import LogoImage from '../../assets/images/logo.webp'

const Logo = () => {
    return (
        <img
            src={LogoImage.src}
            width={LogoImage.width * 0.5}
            height={LogoImage.height * 0.5}
            alt="AIQQQ TALK"
        />
    )
}

export default Logo
