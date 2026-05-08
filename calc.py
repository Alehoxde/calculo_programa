import scipy.integrate as integrate
import numpy as np
import math

# 1
def f1(x):
    return (x**3 / 9) * np.sqrt(1 + (x**4 / 9))
i1, err1 = integrate.quad(f1, 0, 2)

# 2
def f2(x):
    if x == 0: return 1.0
    return np.sin(x) / x
i2, err2 = integrate.quad(f2, 0, np.pi/2)

# 3
def f3(x):
    return np.sin(x**2)
i3, err3 = integrate.quad(f3, 0, np.pi/2)

# 4
def f4(x):
    return np.exp(-x**2)
i4, err4 = integrate.quad(f4, 0, 1)
i4 = (2 / np.sqrt(np.pi)) * i4

# 5
def f5(x):
    return np.sqrt(1 + x**4)
i5, err5 = integrate.quad(f5, 0, 2)

print(f"1: {i1}")
print(f"2: {i2}")
print(f"3: {i3}")
print(f"4: {i4}")
print(f"5: {i5}")
