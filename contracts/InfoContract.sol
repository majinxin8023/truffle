// SPDX-License-Identifier: MIT
// 许可证声明，表明该合约采用 MIT 开源协议

pragma solidity >=0.7.0 <0.9.0;
// 指定该合约适用的 Solidity 编译器版本范围，
// 这里表示大于等于 0.7.0 且小于 0.9.0 的版本

contract InfoContract {
// 声明一个名为 InfoContract 的合约（智能合约的主体）

  string public name;
  // 声明一个公开的字符串类型变量 name，用于存储名字
  // public 关键字会自动生成一个同名的 getter 函数

  uint256 public age;
  // 声明一个公开的 uint256 类型变量 age，用于存储年龄
  // uint256 表示 256 位无符号整数

  // 事件
  event Instructor(string name, uint256 age);
  // 声明一个事件 Instructor，包含两个参数：name（字符串）和 age（uint256）
  // 事件用于在链上记录日志，前端可以监听事件获取链上信息

  function setInfo(string memory _name, uint256 _age) public {
    // 声明一个公开函数 setInfo，接收两个参数：_name（字符串）和 _age（uint256）
    // memory 关键字表示 _name 变量只在函数执行期间临时存储
    // public 表示该函数可以被任何人调用

    name = _name;
    // 将传入的 _name 赋值给合约的 name 变量

    age = _age;
    // 将传入的 _age 赋值给合约的 age 变量

    // 触发一下事件， 前端去监听
    emit Instructor(_name, _age);
    // 触发（emit）Instructor 事件，将 _name 和 _age 作为参数传递
  }

  function sayHi() public pure returns (string memory) { 
    // 声明一个公开的纯函数 sayHi，不读取或修改合约状态
    // 返回一个字符串类型的 "Hi"
    // pure 关键字表示该函数不会读取或修改区块链上的数据

    return "Hi";
    // 返回字符串 "Hi"
  }

  function getInfo() public view returns (string memory, uint256) {
    // 声明一个公开的只读函数 getInfo
    // 返回 name（字符串）和 age（uint256）
    // view 关键字表示该函数只读取区块链上的数据，不会修改

    return (name, age);
    // 返回当前的 name 和 age
  }
}