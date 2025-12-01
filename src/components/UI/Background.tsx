import styles from  '../../styles/Background.module.css'

const Background = ({ children }: { children: React.ReactNode }) => {
    const cubes =[...Array(10)]
  return (
      <div className={styles.area}> 
          <ul className={styles.cubes}>
              {cubes.map((_, i) => (
                  <li key={i}></li>
              ))}
          </ul>

      {/* Render Everything inside the  Background here */}
          <div className={styles.content}>
        {children}
      </div>
    </div>
  )
}

export default Background